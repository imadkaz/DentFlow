import express, { Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import logger from './util/logger';


import { HttpException } from './util/exceptions/http/httpException';
import { NotFoundError } from './util/exceptions/http/NotFoundError';
import { ConflictError } from './util/exceptions/http/ConflictError';
import requestLogger from './middleware/requestLogger';
import routes from './routes';
import { ValidationError } from './util/exceptions/http/ValidationError';


export const app = express();

app.use(helmet());
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

app.use(requestLogger);
app.use('/', routes);

// app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
//     if ( err instanceof HttpException) {
//         const httpException = err as HttpException;
//         // Log includes name, status, message, and details
//         logger.error(" %s [%d] \"%s\" %o", httpException.name, httpException.status, httpException.message, httpException.details || {});
//         // Response includes message and details
//         res.status(httpException.status).json({
//             message: httpException.message,
//             details: httpException.details || undefined
//         });
//     } else {
//         logger.error("Unhandled Error: %s", err.message);
//         res.status(500).json({ 
//             message: "Internal Server Error"
//         });
//     }
// })

app.use((req, res) => {
    res.status(404).json({ message: 'Resource not found' });
});


app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
    if (err instanceof NotFoundError) {
        return res.status(404).json({ message: err.message });
    }
    if (err instanceof ConflictError) {
        return res.status(409).json({ message: err.message });
    }
    if (err instanceof ValidationError) {
        return res.status(400).json({ message: err.message });
    }
    if (err instanceof HttpException) {
        return res.status(err.status).json({
            message: err.message,
            details: err.details,
        });
    }

        // Malformed JSON body (body-parser): the client's mistake, answer in JSON like everything else.
    const parseType = (err as { type?: string }).type;
    if (parseType === 'entity.parse.failed') {
        return res.status(400).json({ message: 'Request body is not valid JSON' });
    }
    if (parseType === 'entity.too.large') {
        return res.status(413).json({ message: 'Request body is too large' });
    }

    // Anything else is OUR bug: log it, never leak the message or stack to the client.
    logger.error('Unhandled Error: %s', err.stack ?? err.message);
    if (res.headersSent) return next(err);
    return res.status(500).json({ message: 'Internal server error' });
});

