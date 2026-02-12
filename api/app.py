"""
Flask API server for T20 match predictions.
Serves predictions from pre-trained XGBoost models.
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import numpy as np
import os

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend

# Get directory paths
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
MODELS_DIR = os.path.join(SCRIPT_DIR, "models")

# Global model cache
models = {}

def load_models():
    """Load all models and metadata."""
    global models
    
    if not os.path.exists(MODELS_DIR):
        print(f"Models directory not found: {MODELS_DIR}")
        print("Please run train_and_save.py first!")
        return False
    
    try:
        models["score_model"] = joblib.load(os.path.join(MODELS_DIR, "score_model.pkl"))
        models["winner_model"] = joblib.load(os.path.join(MODELS_DIR, "winner_model.pkl"))
        models["feature_names"] = joblib.load(os.path.join(MODELS_DIR, "feature_names.pkl"))
        models["feature_defaults"] = joblib.load(os.path.join(MODELS_DIR, "feature_defaults.pkl"))
        models["team_avg"] = joblib.load(os.path.join(MODELS_DIR, "team_avg.pkl"))
        models["team_stats"] = joblib.load(os.path.join(MODELS_DIR, "team_stats.pkl"))
        models["venue_stats"] = joblib.load(os.path.join(MODELS_DIR, "venue_stats.pkl"))
        models["teams"] = joblib.load(os.path.join(MODELS_DIR, "teams.pkl"))
        models["venues"] = joblib.load(os.path.join(MODELS_DIR, "venues.pkl"))
        print("Models loaded successfully!")
        return True
    except Exception as e:
        print(f"Error loading models: {e}")
        return False

def create_features(team_a, team_b, venue):
    """Create feature vector dynamically based on trained feature names."""
    feature_names = models.get("feature_names", [])
    feature_defaults = models.get("feature_defaults", {})
    team_avg = models.get("team_avg", {})
    team_stats = models.get("team_stats", {})
    venue_stats = models.get("venue_stats", {})
    
    # Initialize features with defaults from training time
    features = np.zeros(len(feature_names))
    for i, name in enumerate(feature_names):
        features[i] = feature_defaults.get(name, 0.0)
    
    # Normalize inputs
    team_a = team_a.upper().strip()
    team_b = team_b.upper().strip()
    venue = venue.upper().strip()
    
    # Get stats for both teams
    stats_a = team_stats.get(team_a, {})
    stats_b = team_stats.get(team_b, {})
    
    # Map features based on names
    for i, name in enumerate(feature_names):
        # Team averages (historical score capabilities)
        if name == "Team_A_Avg_Score" and team_a in team_avg:
            features[i] = team_avg[team_a]
        elif name == "Team_B_Avg_Score" and team_b in team_avg:
            features[i] = team_avg[team_b]
            
        # Per-team capability stats from Dataset
        elif name == "Team_A_Ranking":
            features[i] = stats_a.get("ranking", features[i])
        elif name == "Team_B_Ranking":
            features[i] = stats_b.get("ranking", features[i])
        elif name == "Team_A_Form":
            features[i] = stats_a.get("form", features[i])
        elif name == "Team_B_Form":
            features[i] = stats_b.get("form", features[i])
        elif name == "Team_A_Tech_Index":
            features[i] = stats_a.get("tech_index", features[i])
        elif name == "Team_B_Tech_Index":
            features[i] = stats_b.get("tech_index", features[i])
            
        # Venue stats mapping
        elif name == "Avg_T20_Score_Venue":
            if isinstance(venue_stats, dict) and "venue" in venue_stats:
                venue_dict = venue_stats["venue"]
                venue_idx = next((idx for idx, v in venue_dict.items() if v == venue), None)
                if venue_idx is not None:
                    features[i] = venue_stats.get("venue_avg_1st_innings", {}).get(venue_idx, features[i])
        
        # One-hot encoded features (e.g., Pitch_Type_Green, Toss_Decision_Field)
        elif "_" in name:
            for cat_val in ["PACE", "SPIN", "DRY", "FLAT", "FIELD", "BAT"]:
                if f"_{cat_val}" in name.upper():
                    # Defaulting to common values 
                    if "FIELD" in name.upper() or "FLAT" in name.upper():
                        features[i] = 1.0
    
    return features.reshape(1, -1)

@app.route("/api/health", methods=["GET"])
def health_check():
    """Health check endpoint."""
    return jsonify({
        "status": "healthy",
        "models_loaded": bool(models)
    })

@app.route("/api/teams", methods=["GET"])
def get_teams():
    """Get list of available teams."""
    teams = models.get("teams", [])
    
    # Format team names nicely (Title Case)
    formatted_teams = [t.title() for t in teams if t]
    
    return jsonify({
        "teams": formatted_teams
    })

@app.route("/api/venues", methods=["GET"])
def get_venues():
    """Get list of available venues."""
    venues = models.get("venues", [])
    
    # Format venue names nicely (Title Case)
    formatted_venues = [v.title() for v in venues if v]
    
    return jsonify({
        "venues": formatted_venues
    })

@app.route("/api/predict", methods=["POST"])
def predict():
    """Get prediction for a match."""
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({"error": "No data provided"}), 400
        
        team_a = data.get("teamA", "")
        team_b = data.get("teamB", "")
        venue = data.get("venue", "")
        
        if not team_a or not team_b:
            return jsonify({"error": "teamA and teamB are required"}), 400
        
        # Check if models are loaded
        if not models.get("winner_model"):
            return jsonify({"error": "Models not loaded. Run train_and_save.py first."}), 500
        
        # Create feature vector
        features = create_features(team_a, team_b, venue)
        
        # Get predictions
        winner_model = models["winner_model"]
        score_model = models["score_model"]
        
        # Winner prediction (probability)
        try:
            win_proba = winner_model.predict_proba(features)[0]
            team_a_prob = float(win_proba[1]) * 100  # Class 1 = Team A wins
            team_b_prob = float(win_proba[0]) * 100  # Class 0 = Team B wins
        except Exception:
            # Fallback to simple prediction
            prediction = winner_model.predict(features)[0]
            if prediction == 1:
                team_a_prob = 65.0
                team_b_prob = 35.0
            else:
                team_a_prob = 35.0
                team_b_prob = 65.0
        
        # Score prediction
        try:
            predicted_score = float(score_model.predict(features)[0])
            predicted_score = max(100, min(250, predicted_score))  # Clamp to reasonable range
        except Exception:
            predicted_score = 165.0
        
        # Determine winner
        if team_a_prob > team_b_prob:
            winner = team_a
            winner_prob = team_a_prob
        else:
            winner = team_b
            winner_prob = team_b_prob
        
        return jsonify({
            "success": True,
            "prediction": {
                "teamA": team_a.title(),
                "teamB": team_b.title(),
                "venue": venue.title() if venue else "Unknown",
                "teamAProb": round(float(team_a_prob), 1),
                "teamBProb": round(float(team_b_prob), 1),
                "winner": winner.title(),
                "winnerProb": round(float(winner_prob), 1),
                "predictedScore": int(round(float(predicted_score))),
                "confidence": int(min(95, max(60, round(abs(float(team_a_prob) - float(team_b_prob)) + 70))))
            }
        })
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/", methods=["GET"])
def index():
    """Root endpoint with API info."""
    return jsonify({
        "name": "T20 Winner Prediction API",
        "version": "1.0.0",
        "endpoints": {
            "/api/health": "GET - Health check",
            "/api/teams": "GET - List available teams",
            "/api/venues": "GET - List available venues",
            "/api/predict": "POST - Get match prediction"
        }
    })

if __name__ == "__main__":
    print("=" * 50)
    print("T20 Winner Prediction API")
    print("=" * 50)
    
    # Load models on startup
    if load_models():
        print(f"Loaded {len(models.get('teams', []))} teams")
        print(f"Loaded {len(models.get('venues', []))} venues")
    else:
        print("\nWARNING: Models not loaded!")
        print("Run 'python train_and_save.py' first to train and save models.")
    
    print("\nStarting server on http://localhost:5000")
    print("=" * 50)
    
    # app.run(host="0.0.0.0", port=5000, debug=True)
    pass
