import os
from flask import Flask, render_template, render_template, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

responses = []

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/submit_data', methods=['POST'])
def submit_data():
    data = request.get_json()

    if not data or not all(k in data for k in ('name', 'email', 'age', 'college')):
        return jsonify({'error': 'Missing data or invalid format'}), 400

    try:
        age = int(data['age'])
    except ValueError:
        return jsonify({'error': 'Age must be a number'}), 400

    if not (0 <= age <= 100):
        return jsonify({'error': 'Age must be between 0 and 100.'}), 400

    responses.append(data)
    return jsonify({'message': 'Data submitted successfully!'}), 200

@app.route('/get_responses', methods=['GET'])
def get_responses():
    return jsonify(responses), 200

if __name__ == '__main__':
    app.run(port=int(os.environ.get("PORT", 5000)), debug=True)