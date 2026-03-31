# Multi-stage frontend Dockerfile
FROM node:18-alpine AS build

WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Use an official Nginx image as the production server
FROM nginx:stable-alpine
COPY --from=build /app/dist /usr/share/nginx/html
# Copy a custom Nginx configuration to point to index.html for React Router
# For simplicity, we'll use a basic default nginx setup
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
