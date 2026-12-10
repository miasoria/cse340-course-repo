
// Import any needed model functions
import {
    getUpcomingProjects,
    getProjectDetails
} from '../models/projects.js';

import {
    getAllCategories,
    getCategoriesByProjectId,
    updateCategoryAssignments
} from '../models/categories.js';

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

    const title = 'Service Project Details';

    res.render('project', {
        title,
        project,
        categories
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

// Export any controller functions
export {
    showProjectsPage,
    showProjectDetailsPage,
    showAssignCategoriesForm,
    processAssignCategoriesForm
};
;