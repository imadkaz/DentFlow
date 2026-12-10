import logger from './util/logger';
import config from './config';
import { app } from './app';

app.listen(config.port, config.host, () => {
    logger.info('Server is running on port %d', config.port);
});