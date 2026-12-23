FROM nginx:alpine
COPY index.html styles.css app.js icons.js map.js world.js place-map.js astronomy.js geography.js sw.js /usr/share/nginx/html/
COPY assets/ /usr/share/nginx/html/assets/
