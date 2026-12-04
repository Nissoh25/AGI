/**
 * AGI Vision System — Logger
 * Winston-based structured logging
 */

import winston from 'winston';

export function createLogger(name, options = {}) {
  const { level = 'info', format = 'combined' } = options;
  
  return winston.createLogger({
    level,
    format: winston.format.combine(
      winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
      winston.format.colorize(),
      winston.format.printf(({ timestamp, level, message, context, metadata }) => {
        const contextStr = context ? ` [${context}]` : '';
        const metadataStr = metadata ? ` ${JSON.stringify(metadata)}` : '';
        return `${timestamp} ${level.toUpperCase()} ${name}${contextStr}: ${message}${metadataStr}`;
      })
    ),
    transports: [
      new winston.transports.Console(),
      new winston.transports.File({ 
        filename: 'logs/error.log', 
        level: 'error',
        maxsize: 5242880,
        maxFiles: 5
      }),
      new winston.transports.File({ 
        filename: 'logs/combined.log',
        maxsize: 5242880,
        maxFiles: 5
      })
    ]
  });
}

export const logger = createLogger('AGI-Vision-System');
