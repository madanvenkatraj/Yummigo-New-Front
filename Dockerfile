# Build stage
FROM node:20 AS build
WORKDIR /app
ARG VITE_API_BASE
ENV VITE_API_BASE=$VITE_API_BASE
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Export build artifacts for nginx consumer
FROM scratch AS export
COPY --from=build /app/dist /

