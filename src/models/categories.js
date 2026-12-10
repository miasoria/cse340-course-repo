import db from './db.js'

const getAllCategories = async () => {
    const query = `
        SELECT category_id, category_name
        FROM public.categories;
    `;

    const result = await db.query(query);

    return result.rows;
}

const getCategoryDetails = async (categoryId) => {
    const query = `
        SELECT category_id, category_name
        FROM public.categories
        WHERE category_id = $1;
    `;

    const result = await db.query(query, [categoryId]);

    return result.rows[0] || null;
};

const getCategoriesByProjectId = async (projectId) => {
    const query = `
        SELECT c.category_id, c.category_name
        FROM public.categories c
        JOIN public.project_category pc
            ON c.category_id = pc.category_id
        WHERE pc.project_id = $1
        ORDER BY c.category_id;
    `;

    const result = await db.query(query, [projectId]);

    return result.rows;
};

const assignCategoryToProject = async (projectId, categoryId) => {
    const query = `
        INSERT INTO public.project_category (project_id, category_id)
        VALUES ($1, $2);
    `;

    const queryParams = [projectId, categoryId];

    await db.query(query, queryParams);
};

const updateCategoryAssignments = async (projectId, categoryIds) => {
    const deleteQuery = `
        DELETE FROM public.project_category
        WHERE project_id = $1;
    `;

    await db.query(deleteQuery, [projectId]);

    for (const categoryId of categoryIds) {
        await assignCategoryToProject(projectId, categoryId);
    }
};

// Create a new category
const createCategory = async (categoryName) => {
    const query = `
        INSERT INTO public.categories (category_name)
        VALUES ($1)
        RETURNING category_id;
    `;

    const result = await db.query(query, [categoryName]);

    return result.rows[0].category_id;
};

// Update an existing category
const updateCategory = async (categoryId, categoryName) => {
    const query = `
        UPDATE public.categories
        SET category_name = $2
        WHERE category_id = $1
        RETURNING category_id;
    `;

    const result = await db.query(query, [categoryId, categoryName]);

    return result.rows[0]?.category_id || null;
};

export {
    getAllCategories, getCategoryDetails, getCategoriesByProjectId, assignCategoryToProject,
    updateCategoryAssignments, createCategory, updateCategory };