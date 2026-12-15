# Development image for Drake Academy. Debian (glibc) based so the same
# node_modules volume also works inside the Playwright image.
FROM node:22-bookworm-slim
WORKDIR /app
# Pre-create node_modules owned by the non-root user so the named volume
# inherits the right ownership on first mount.
RUN mkdir -p /app/node_modules && chown -R node:node /app
USER node
EXPOSE 5173 4173
CMD ["npm", "run", "dev"]
