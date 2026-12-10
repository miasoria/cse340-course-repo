// Import any needed model functions
import {
    getAllCategories,
    getCategoryDetails,
    createCategory,
    updateCategory
} from '../models/categories.js';
import { getProjectsByCategoryId } from '../models/projects.js';
import { body, validationResult } from 'express-validator';

// Category validation rules
const categoryValidation = [
    body('categoryName')
        .trim()
        .notEmpty()
        .withMessage('Category name is required.')
        .bail()
        .isLength({ min: 3, max: 100 })
        .withMessage('Category name must be between 3 and 100 characters.')
];

// Define any controller functions
const showCategoriesPage = async (req, res) => {
    const categories = await getAllCategories();
    const title = 'Service Categories';

    res.render('categories', { title, categories });
};

const showCategoryDetailsPage = async (req, res) => {
    const categoryId = req.params.id;

    const category = await getCategoryDetails(categoryId);
    const projects = await getProjectsByCategoryId(categoryId);

    const title = 'Category Details';

    res.render('category', {
        title,
        category,
        projects
    });
};

// Display the new category form
const showNewCategoryForm = async (req, res) => {
    const title = 'New Category';

    res.render('new-category', {
        title,
        errors: [],
        categoryName: ''
    });
};

// Process the new category form
const processNewCategoryForm = async (req, res) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        const title = 'New Category';

        return res.status(400).render('new-category', {
            title,
            errors: errors.array(),
            categoryName: req.body.categoryName
        });
    }

    const { categoryName } = req.body;

    await createCategory(categoryName);

    req.flash('success', 'Category created successfully!');

    res.redirect('/categories');
};

// Display the edit category form
const showEditCategoryForm = async (req, res) => {
    const categoryId = req.params.id;
    const category = await getCategoryDetails(categoryId);
    const title = 'Edit Category';

    res.render('edit-category', {
        title,
        category,
        errors: []
    });
};

// Process the edit category form
const processEditCategoryForm = async (req, res) => {
    const categoryId = req.params.id;
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        const category = await getCategoryDetails(categoryId);
        const title = 'Edit Category';

        return res.status(400).render('edit-category', {
            title,
            category: {
                ...category,
                category_name: req.body.categoryName
            },
            errors: errors.array()
        });
    }

    const { categoryName } = req.body;

    await updateCategory(categoryId, categoryName);

    req.flash('success', 'Category updated successfully!');

    res.redirect(`/category/${categoryId}`);
};

// Export controller functions
export {
    showCategoriesPage,
    showCategoryDetailsPage,
    categoryValidation,
    showNewCategoryForm,
    processNewCategoryForm,
    showEditCategoryForm,
    processEditCategoryForm
};