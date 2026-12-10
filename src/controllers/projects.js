// Import any needed model functions
import {
    getUpcomingProjects,
    getProjectDetails,
    createProject,
    updateProject,
    addVolunteer,
    removeVolunteer,
    isUserVolunteering,
    getVolunteerProjects
} from '../models/projects.js';

import { getAllOrganizations } from '../models/organizations.js';

import {
    getAllCategories,
    getCategoriesByProjectId,
    updateCategoryAssignments
} from '../models/categories.js';

import { body, validationResult } from 'express-validator';

// Project validation rules
const projectValidation = [
    body('title')
        .trim()
        .notEmpty().withMessage('Title is required')
        .isLength({ min: 3, max: 200 })
        .withMessage('Title must be between 3 and 200 characters'),

    body('description')
        .trim()
        .notEmpty().withMessage('Description is required')
        .isLength({ max: 1000 })
        .withMessage('Description must be less than 1000 characters'),

    body('location')
        .trim()
        .notEmpty().withMessage('Location is required')
        .isLength({ max: 200 })
        .withMessage('Location must be less than 200 characters'),

    body('date')
        .notEmpty().withMessage('Date is required')
        .isISO8601().withMessage('Date must be a valid date format'),

    body('organizationId')
        .notEmpty().withMessage('Organization is required')
        .isInt().withMessage('Organization must be a valid integer')
];

const NUMBER_OF_UPCOMING_PROJECTS = 5;

// Define any controller functions
const showProjectsPage = async (req, res) => {
    const projects = await getUpcomingProjects(NUMBER_OF_UPCOMING_PROJECTS);

    const title = 'Upcoming Service Projects';

    res.render('projects', {
        title,
        projects
    });
};

const showProjectDetailsPage = async (req, res) => {
    const projectId = req.params.id;

    const project = await getProjectDetails(projectId);
    const categories = await getCategoriesByProjectId(projectId);

    let isVolunteering = false;

    if (req.session.user) {
        isVolunteering = await isUserVolunteering(
            projectId,
            req.session.user.user_id
        );
    }

    const title = 'Service Project Details';

    res.render('project', {
        title,
        project,
        categories,
        isVolunteering
    });
};

// Display the assign categories form
const showAssignCategoriesForm = async (req, res) => {
    const projectId = req.params.id;

    const project = await getProjectDetails(projectId);
    const categories = await getAllCategories();
    const assignedCategories = await getCategoriesByProjectId(projectId);

    const assignedCategoryIds = assignedCategories.map(
        category => category.category_id
    );

    const title = 'Assign Categories';

    res.render('assign-categories', {
        title,
        project,
        categories,
        assignedCategoryIds
    });
};

// Process category assignments
const processAssignCategoriesForm = async (req, res) => {
    const projectId = req.params.id;

    let categoryIds = req.body.categoryIds || [];

    if (!Array.isArray(categoryIds)) {
        categoryIds = [categoryIds];
    }

    await updateCategoryAssignments(projectId, categoryIds);

    req.flash('success', 'Categories updated successfully!');

    res.redirect(`/project/${projectId}`);
};

// Display the new project form
const showNewProjectForm = async (req, res) => {
    const organizations = await getAllOrganizations();
    const title = 'New Service Project';

    res.render('new-project', {
        title,
        organizations
    });
};

// Process the new project form
const processNewProjectForm = async (req, res) => {

    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        errors.array().forEach(error => {
            req.flash('error', error.msg);
        });

        return res.redirect('/new-project');
    }

    const {
        title,
        description,
        date,
        location,
        organizationId
    } = req.body;

    await createProject(
        title,
        description,
        date,
        location,
        organizationId
    );

    req.flash('success', 'Project created successfully!');

    res.redirect('/projects');
};


// Display the edit project form
const showEditProjectForm = async (req, res) => {
    const projectId = req.params.id;

    const project = await getProjectDetails(projectId);
    const organizations = await getAllOrganizations();

    const title = 'Edit Service Project';

    res.render('edit-project', {
        title,
        project,
        organizations
    });
};

// Process the edit project form
const processEditProjectForm = async (req, res) => {

    const projectId = req.params.id;
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        errors.array().forEach(error => {
            req.flash('error', error.msg);
        });

        return res.redirect(`/edit-project/${projectId}`);
    }

    const {
        title,
        description,
        date,
        location,
        organizationId
    } = req.body;

    await updateProject(
        projectId,
        title,
        description,
        date,
        location,
        organizationId
    );

    req.flash('success', 'Project updated successfully!');

    res.redirect(`/project/${projectId}`);
};

// Process volunteer registration
const processVolunteerSignup = async (req, res) => {
    const projectId = req.params.id;
    const userId = req.session.user.user_id;

    await addVolunteer(projectId, userId);

    req.flash('success', 'You are now volunteering for this project!');

    res.redirect(`/project/${projectId}`);
};

// Process volunteer removal
const processVolunteerRemoval = async (req, res) => {
    const projectId = req.params.id;
    const userId = req.session.user.user_id;

    await removeVolunteer(projectId, userId);

    req.flash('success', 'You are no longer volunteering for this project.');

    res.redirect(`/project/${projectId}`);
};

// Export any controller functions
export {
    showProjectsPage,
    showProjectDetailsPage,
    showAssignCategoriesForm,
    processAssignCategoriesForm,
    showNewProjectForm,
    processNewProjectForm,
    showEditProjectForm,
    processEditProjectForm,
    processVolunteerSignup,
    processVolunteerRemoval,
    projectValidation
};