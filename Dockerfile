FROM nginx:1.27-alpine

# Custom Nginx configuration — replaces default server block
COPY nginx-default.conf /etc/nginx/conf.d/default.conf

# Static files served under /projects/todo-ui-0730/ sub-path
COPY *.html *.ico /usr/share/nginx/html/projects/todo-ui-0730/
COPY css/ /usr/share/nginx/html/projects/todo-ui-0730/css/
COPY js/ /usr/share/nginx/html/projects/todo-ui-0730/js/

EXPOSE 80
