document.addEventListener('DOMContentLoaded', () => {
    const registrationForm = document.getElementById('registrationForm');
    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const ageInput = document.getElementById('age');
    const collegeInput = document.getElementById('college');
    const submitBtn = document.getElementById('submitBtn');
    const viewResponsesBtn = document.getElementById('viewResponsesBtn');
    const messageDiv = document.getElementById('messageDiv');
    const responsesContainer = document.getElementById('responsesContainer');
    const responsesTableBody = document.getElementById('responsesTableBody');

    const displayMessage = (msg, type) => {
        messageDiv.textContent = msg;
        messageDiv.className = type; // 'success' or 'error'
        messageDiv.style.display = 'block';
    };

    registrationForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        messageDiv.style.display = 'none'; // Hide previous messages

        const name = nameInput.value.trim();
        const email = emailInput.value.trim();
        const age = parseInt(ageInput.value.trim(), 10);
        const college = collegeInput.value.trim();

        // Basic client-side validation
        if (!name || !email || !age || !college) {
            displayMessage('All fields are required.', 'error');
            return;
        }

        if (isNaN(age) || age < 0 || age > 100) {
            displayMessage('Age must be between 0 and 100.', 'error');
            return;
        }

        // Email validation (simple regex, browser's type="email" also helps)
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            displayMessage('Please enter a valid email address.', 'error');
            return;
        }

        const formData = {
            name: name,
            email: email,
            age: age,
            college: college
        };

        try {
            const response = await fetch('/submit_data', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'An unknown error occurred.');
            }

            const result = await response.json();
            displayMessage(result.message || 'Registration successful!', 'success');
            registrationForm.reset(); // Clear the form

        } catch (error) {
            console.error('Submission error:', error);
            displayMessage(`Error: ${error.message}`, 'error');
        }
    });

    viewResponsesBtn.addEventListener('click', async () => {
        messageDiv.style.display = 'none'; // Hide previous messages
        try {
            const response = await fetch('/get_responses');
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to fetch responses.');
            }
            const data = await response.json();

            // Ensure data is an array, even if the backend sends an object like {"students": [...]}
            const studentResponses = Array.isArray(data) ? data : (data.students || []);

            responsesTableBody.innerHTML = ''; // Clear existing rows

            if (studentResponses.length === 0) {
                const row = document.createElement('tr');
                const cell = document.createElement('td');
                cell.colSpan = 4;
                cell.textContent = 'No responses yet.';
                cell.style.textAlign = 'center';
                row.appendChild(cell);
                responsesTableBody.appendChild(row);
            } else {
                studentResponses.forEach(student => {
                    const row = document.createElement('tr');

                    const nameCell = document.createElement('td');
                    nameCell.textContent = student.name;
                    row.appendChild(nameCell);

                    const emailCell = document.createElement('td');
                    emailCell.textContent = student.email;
                    row.appendChild(emailCell);

                    const ageCell = document.createElement('td');
                    ageCell.textContent = student.age;
                    row.appendChild(ageCell);

                    const collegeCell = document.createElement('td');
                    collegeCell.textContent = student.college;
                    row.appendChild(collegeCell);

                    responsesTableBody.appendChild(row);
                });
            }
            responsesContainer.style.display = 'block';

        } catch (error) {
            console.error('Fetch responses error:', error);
            displayMessage(`Error fetching responses: ${error.message}`, 'error');
            responsesContainer.style.display = 'none';
        }
    });
});