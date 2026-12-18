FROM node:26-alpine
LABEL maintainer="claudiofrancisco@gmail.com"

WORKDIR /app
RUN chown node:node /app
USER node

COPY --chown=node:node package*.json ./
RUN npm ci

COPY --chown=node:node . .
RUN --mount=type=secret,id=env,target=/app/.env,uid=1000,required=true \
    npm run build

EXPOSE 3000
CMD ["npm", "start"]