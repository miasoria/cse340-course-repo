
/**
 * Flash Message Middleware
 *
 * Provides temporary message storage that survives redirects
 * but is consumed on render.
 */

const flashMiddleware = (req, res, next) => {
    /**
     * Initialize flash storage if it doesn't exist.
     */
    req.flash = function (type, message) {

        if (!req.session.flash) {
            req.session.flash = {
                success: [],
                error: [],
                warning: [],
                info: []
            };
        }

        // Store a new message
        if (type && message) {
            if (!req.session.flash[type]) {
                req.session.flash[type] = [];
            }

            req.session.flash[type].push(message);
            return;
        }

        // Retrieve messages of one type
        if (type && !message) {
            const messages = req.session.flash[type] || [];

            req.session.flash[type] = [];

            return messages;
        }

        // Retrieve all messages
        const allMessages = req.session.flash || {
            success: [],
            error: [],
            warning: [],
            info: []
        };

        req.session.flash = {
            success: [],
            error: [],
            warning: [],
            info: []
        };

        return allMessages;
    };

    next();
};

/**
 * Make flash available to all EJS templates.
 */
const flashLocals = (req, res, next) => {
    res.locals.flash = req.flash;
    next();
};

/**
 * Combined flash middleware.
 */
const flash = (req, res, next) => {
    flashMiddleware(req, res, () => {
        flashLocals(req, res, next);
    });
};

export default flash;
