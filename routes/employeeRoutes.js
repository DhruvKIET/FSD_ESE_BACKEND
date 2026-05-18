const express = require('express');
const {
    getEmployees,
    addEmployee,
    searchEmployees,
    updateEmployee,
    deleteEmployee,
} = require('../controllers/employeeController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.route('/')
    .get(getEmployees)
    .post(addEmployee);

router.get('/search', searchEmployees);

router.route('/:id')
    .put(updateEmployee)
    .delete(deleteEmployee);

module.exports = router;
