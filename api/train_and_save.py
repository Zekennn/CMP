"""
Train XGBoost models and save them as pickle files for the API.
Run this once to generate the model artifacts.
"""

import pandas as pd
import numpy as np
import joblib
import os

# Get the directory of this script
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.dirname(SCRIPT_DIR)  # Parent directory (Cricket winner)

def load_data():
    """Load and preprocess the datasets."""
    # Try multiple possible locations for the CSV files
    possible_paths = [
        os.path.join(DATA_DIR, ".."),  # Cricket winner folder
        DATA_DIR,  # cricket-ui folder
        os.path.join(SCRIPT_DIR, "..", ".."),  # Up two levels
    ]
    
    match_df = None
    matches_df = None
    
    for base_path in possible_paths:
        try:
            match_path = os.path.join(base_path, "Dataset", "Match_dataset.csv")
            matches_path = os.path.join(base_path, "Dataset", "t20_matches.csv")
            
            if os.path.exists(match_path) and os.path.exists(matches_path):
                match_df = pd.read_csv(match_path)
                matches_df = pd.read_csv(matches_path)
                print(f"Loaded data from: {os.path.join(base_path, 'Dataset')}")
                break
        except Exception as e:
            continue
    
    if match_df is None:
        raise FileNotFoundError("Could not find Match_dataset.csv and t20_matches.csv")
    
    return match_df, matches_df

def preprocess_data(match_df, matches_df):
    """Preprocess and feature engineer the data based on t20winnter.py logic."""
    
    # Normalize team and venue names
    for col in ["Team_A", "Team_B", "Venue"]:
        if col in match_df.columns:
            match_df[col] = match_df[col].astype(str).str.upper().str.strip()

    for col in ["team1", "team2", "venue", "home", "away"]:
        if col in matches_df.columns:
            matches_df[col] = matches_df[col].astype(str).str.upper().str.strip()

    # Calculate venue statistics exactly like t20winnter.py
    venue_col = "venue"
    score_col = "innings1_runs"
    
    venue_stats = (
        matches_df
        .dropna(subset=[venue_col, score_col])
        .groupby(venue_col)[score_col]
        .agg(["mean", "max", "count"])
        .reset_index()
    )
    venue_stats.columns = ["venue", "venue_avg_1st_innings", "venue_max_score", "venue_matches"]
    
    # Merge venue stats into match_df
    match_df = match_df.merge(venue_stats, left_on="Venue", right_on="venue", how="left")
    
    # Calculate team average scores exactly like t20winnter.py
    team_scores = pd.concat([
        matches_df[["home", "innings1_runs"]].rename(columns={"home": "team", "innings1_runs": "score"}),
        matches_df[["away", "innings2_runs"]].rename(columns={"away": "team", "innings2_runs": "score"})
    ], ignore_index=True).dropna(subset=["score"])
    
    team_avg = team_scores.groupby("team")["score"].mean().to_dict()
    
    # Map team averages to match_df
    match_df["Team_A_Avg_Score"] = match_df["Team_A"].map(team_avg)
    match_df["Team_B_Avg_Score"] = match_df["Team_B"].map(team_avg)
    
    # Calculate team-specific statistics (Ranking, Form, Tech Index) from match_df
    # We'll use Team_A columns as they contain the same set of teams as Team_B eventually
    team_metadata = (
        match_df.groupby("Team_A")
        .agg({
            "Team_A_Ranking": "mean",
            "Team_A_Form": "mean",
            "Team_A_Tech_Index": "mean"
        })
        .rename(columns={
            "Team_A_Ranking": "ranking",
            "Team_A_Form": "form",
            "Team_A_Tech_Index": "tech_index"
        })
        .to_dict("index")
    )
    
    # Teams and Venues for the API
    teams = sorted(list(set(match_df["Team_A"].unique()) | set(match_df["Team_B"].unique())))
    venues = sorted(match_df["Venue"].unique().tolist())
    
    return match_df, venue_stats, team_avg, teams, venues, team_metadata

def train_models(match_df):
    """Train the XGBoost models using user's custom logic."""
    from sklearn.model_selection import train_test_split
    from xgboost import XGBRegressor, XGBClassifier
    
    # User's custom winner logic: based on Tech Index
    if "Team_A_Tech_Index" in match_df.columns and "Team_B_Tech_Index" in match_df.columns:
        match_df["winner"] = (match_df["Team_A_Tech_Index"] > match_df["Team_B_Tech_Index"]).astype(int)
    else:
        # Fallback if tech index missing
        match_df["winner"] = (match_df["Team_A_Avg_Score"] > match_df["Team_B_Avg_Score"]).astype(int)
        
    TARGET_COL = "Match_Total"
    WINNER_COL = "winner"
    
    NON_ML_COLS = [
        "Match_ID", "Date", "Venue", "Team_A", "Team_B", "Stage",
        "Toss_Winner", "venue", "venue_avg_1st_innings", "venue_max_score", "venue_matches"
    ]
    
    # Prepare features: exclude non-ML columns and targets
    X = match_df.drop(columns=NON_ML_COLS + [TARGET_COL, WINNER_COL], errors="ignore")
    
    # Fill missing values exactly like t20winnter.py
    for col in X.select_dtypes(include=np.number).columns:
        X[col].fillna(X[col].median(), inplace=True)
    
    for col in X.select_dtypes(include="object").columns:
        X[col].fillna(X[col].mode()[0], inplace=True)
        
    # Handle categorical columns (Pitch_Type, Toss_Decision)
    categorical_cols = ["Pitch_Type", "Toss_Decision"]
    available_cat_cols = [c for c in categorical_cols if c in X.columns]
    X = pd.get_dummies(X, columns=available_cat_cols, drop_first=True)
    
    y_score = match_df[TARGET_COL]
    y_winner = match_df[WINNER_COL]
    
    # Train-test split
    X_train, X_test, y_score_train, y_score_test, y_win_train, y_win_test = train_test_split(
        X, y_score, y_winner, test_size=0.3, random_state=42, stratify=y_winner
    )
    
    print(f"Training with {len(X_train)} samples, {X.shape[1]} features")
    
    # Train models with user's specific parameters
    score_model = XGBRegressor(n_estimators=500, max_depth=7, learning_rate=0.03, random_state=42)
    score_model.fit(X_train, y_score_train)
    
    winner_model = XGBClassifier(n_estimators=400, max_depth=6, learning_rate=0.03, eval_metric="logloss", random_state=42)
    winner_model.fit(X_train, y_win_train)
    
    feature_names = X.columns.tolist()
    
    # Calculate defaults (medians) for all features
    feature_defaults = {}
    for col in X.columns:
        if np.issubdtype(X[col].dtype, np.number):
            feature_defaults[col] = float(X[col].median())
        else:
            feature_defaults[col] = 0.0
            
    return score_model, winner_model, feature_names, feature_defaults

def main():
    """Main training pipeline."""
    print("=" * 50)
    print("T20 Winner Prediction Model Training")
    print("=" * 50)
    
    # Create models directory
    models_dir = os.path.join(SCRIPT_DIR, "models")
    os.makedirs(models_dir, exist_ok=True)
    
    # Load data
    print("\n1. Loading data...")
    match_df, matches_df = load_data()
    print(f"   Match dataset: {len(match_df)} records")
    print(f"   Matches dataset: {len(matches_df)} records")
    
    # Preprocess data
    print("\n2. Preprocessing data...")
    match_df, venue_stats, team_avg, teams, venues, team_metadata = preprocess_data(match_df, matches_df)
    print(f"   Teams found: {len(teams)}")
    print(f"   Venues found: {len(venues)}")
    
    # Train models
    print("\n3. Training models...")
    score_model, winner_model, feature_names, feature_defaults = train_models(match_df)
    
    # Save models and metadata
    print("\n4. Saving models and metadata...")
    
    joblib.dump(score_model, os.path.join(models_dir, "score_model.pkl"))
    joblib.dump(winner_model, os.path.join(models_dir, "winner_model.pkl"))
    joblib.dump(feature_names, os.path.join(models_dir, "feature_names.pkl"))
    joblib.dump(feature_defaults, os.path.join(models_dir, "feature_defaults.pkl"))
    joblib.dump(team_avg, os.path.join(models_dir, "team_avg.pkl"))
    joblib.dump(team_metadata, os.path.join(models_dir, "team_stats.pkl"))
    joblib.dump(venue_stats.to_dict(), os.path.join(models_dir, "venue_stats.pkl"))
    joblib.dump(teams, os.path.join(models_dir, "teams.pkl"))
    joblib.dump(venues, os.path.join(models_dir, "venues.pkl"))
    
    print(f"   Models saved to: {models_dir}")
    
    print("\n" + "=" * 50)
    print("Training complete!")
    print("=" * 50)

if __name__ == "__main__":
    main()
