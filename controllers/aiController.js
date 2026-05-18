const axios = require('axios');
const Employee = require('../models/Employee');

// @desc    Generate AI recommendations
// @route   POST /api/ai/recommend
// @access  Private
exports.getAIRecommendations = async (req, res, next) => {
    try {
        const { employeeId } = req.body;
        
        let employees;
        if (employeeId) {
            const employee = await Employee.findById(employeeId);
            if (!employee) {
                return res.status(404).json({ success: false, error: 'Employee not found' });
            }
            employees = [employee];
        } else {
            employees = await Employee.find();
        }

        if (employees.length === 0) {
            return res.status(400).json({ success: false, error: 'No employees found to analyze' });
        }

        const employeeData = employees.map(emp => ({
            name: emp.name,
            department: emp.department,
            skills: emp.skills.join(', '),
            performanceScore: emp.performanceScore,
            experience: emp.experience
        }));

        const prompt = `
        Analyze the following employee data and provide:
        1. Promotion Recommendations (who should be promoted and why)
        2. Employee Ranking (rank them based on performance and experience)
        3. Training Suggestions (what skills should they acquire based on their current profile)
        4. AI Feedback (general performance feedback for each employee)

        Employee Data:
        ${JSON.stringify(employeeData, null, 2)}

        Provide the response in a clear, structured JSON format with the following keys:
        - promotionRecommendations: Array of strings
        - employeeRanking: Array of strings
        - trainingSuggestions: Array of strings
        - generalFeedback: Array of strings
        `;

        const response = await axios.post('https://openrouter.ai/api/v1/chat/completions', {
            model: 'openrouter/auto',
            messages: [
                { role: 'system', content: 'You are an HR AI Assistant specialized in employee performance analytics.' },
                { role: 'user', content: prompt }
            ]
        }, {
            headers: {
                'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
                'Content-Type': 'application/json',
                'HTTP-Referer': 'http://localhost:3000', // Optional
                'X-Title': 'ESE AI Employee Analytics' // Optional
            }
        });

        const aiOutput = response.data.choices[0].message.content;
        
        // Try to parse JSON from AI output if it's wrapped in code blocks
        let structuredData;
        try {
            const jsonMatch = aiOutput.match(/\{[\s\S]*\}/);
            structuredData = jsonMatch ? JSON.parse(jsonMatch[0]) : { rawOutput: aiOutput };
        } catch (e) {
            structuredData = { rawOutput: aiOutput };
        }

        res.status(200).json({ success: true, data: structuredData });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, error: 'AI Recommendation failed: ' + (err.response?.data?.error?.message || err.message) });
    }
};
