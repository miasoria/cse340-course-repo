import db from './db.js';

const getAllProjects = async () => {
    const query = `
        SELECT
            sp.project_id,
            sp.title,
            TO_CHAR(sp.project_date, 'FMMonth DD, YYYY') AS formatted_date,
            o.name AS organization_name
        FROM public.service_project sp
        JOIN public.organization o
            ON sp.organization_id = o.organization_id
        ORDER BY sp.project_date;
    `;

    const result = await db.query(query);

    return result.rows;
};

const getUpcomingProjects = async (number_of_projects) => {
    const query = `
        SELECT
            p.project_id,
            p.title,
            p.description,
            p.project_date AS date,
            p.location,
            p.organization_id,
            o.name AS organization_name
        FROM public.service_project p
        JOIN public.organization o
            ON p.organization_id = o.organization_id
        WHERE p.project_date >= CURRENT_DATE
        ORDER BY p.project_date ASC
        LIMIT $1;
    `;

    const queryParams = [number_of_projects];
    const result = await db.query(query, queryParams);

    return result.rows;
};

const getProjectDetails = async (id) => {
    const query = `
        SELECT
            p.project_id,
            p.title,
            p.description,
            p.project_date AS date,
            p.location,
            p.organization_id,
            o.name AS organization_name
        FROM public.service_project p
        JOIN public.organization o
            ON p.organization_id = o.organization_id
        WHERE p.project_id = $1;
    `;

    const queryParams = [id];
    const result = await db.query(query, queryParams);

    return result.rows[0] || null;
};

const getProjectsByOrganizationId = async (organizationId) => {
    const query = `
        SELECT
            project_id,
            organization_id,
            title,
            description,
            location,
            project_date
        FROM public.service_project
        WHERE organization_id = $1
        ORDER BY project_date;
    `;

    const queryParams = [organizationId];
    const result = await db.query(query, queryParams);

    return result.rows;
};

const getProjectsByCategoryId = async (categoryId) => {
    const query = `
        SELECT
            p.project_id,
            p.title,
            p.description,
            p.project_date,
            p.location,
            p.organization_id
        FROM public.service_project p
        JOIN public.project_category pc
            ON p.project_id = pc.project_id
        WHERE pc.category_id = $1
        ORDER BY p.project_date;
    `;

    const result = await db.query(query, [categoryId]);

    return result.rows;
};


// Create a new service project
const createProject = async (title, description, projectDate, location, organizationId) => {
    const query = `
        INSERT INTO public.service_project (
            title,
            description,
            project_date,
            location,
            organization_id
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING project_id;
    `;

    const queryParams = [
        title,
        description,
        projectDate,
        location,
        organizationId
    ];

    const result = await db.query(query, queryParams);

    return result.rows[0].project_id;
};

// Update an existing service project
const updateProject = async (
    projectId,
    title,
    description,
    projectDate,
    location,
    organizationId
) => {
    const query = `
        UPDATE public.service_project
        SET
            title = $2,
            description = $3,
            project_date = $4,
            location = $5,
            organization_id = $6
        WHERE project_id = $1
        RETURNING project_id;
    `;

    const queryParams = [
        projectId,
        title,
        description,
        projectDate,
        location,
        organizationId
    ];

    const result = await db.query(query, queryParams);

    if (result.rowCount === 0) {
        throw new Error('Project not found.');
    }

    return result.rows[0].project_id;
};


// Add a volunteer to a service project
const addVolunteer = async (projectId, userId) => {
    const query = `
        INSERT INTO public.project_volunteer (
            project_id,
            user_id
        )
        VALUES ($1, $2)
        ON CONFLICT (user_id, project_id) DO NOTHING;
    `;

    const queryParams = [projectId, userId];
    const result = await db.query(query, queryParams);

    return result.rowCount;
};

// Remove a volunteer from a service project
const removeVolunteer = async (projectId, userId) => {
    const query = `
        DELETE FROM public.project_volunteer
        WHERE project_id = $1
        AND user_id = $2;
    `;

    const queryParams = [projectId, userId];
    const result = await db.query(query, queryParams);

    return result.rowCount;
};

// Check if a user is already volunteering for a project
const isUserVolunteering = async (projectId, userId) => {
    const query = `
        SELECT 1
        FROM public.project_volunteer
        WHERE project_id = $1
        AND user_id = $2;
    `;

    const queryParams = [projectId, userId];
    const result = await db.query(query, queryParams);

    return result.rowCount > 0;
};

// Get all projects a user volunteered for
const getVolunteerProjects = async (userId) => {
    const query = `
        SELECT
            sp.project_id,
            sp.title,
            sp.description,
            sp.project_date AS date,
            sp.location,
            o.name AS organization_name
        FROM public.project_volunteer pv
        JOIN public.service_project sp
            ON pv.project_id = sp.project_id
        JOIN public.organization o
            ON sp.organization_id = o.organization_id
        WHERE pv.user_id = $1
        ORDER BY sp.project_date ASC;
    `;

    const result = await db.query(query, [userId]);

    return result.rows;
};


export {
    getAllProjects,
    getUpcomingProjects,
    getProjectDetails,
    getProjectsByOrganizationId,
    getProjectsByCategoryId,
    createProject,
    updateProject,
    addVolunteer,
    removeVolunteer,
    isUserVolunteering,
    getVolunteerProjects
};