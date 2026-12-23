FROM nginx:alpine
COPY index.html styles.css app.js icons.js map.js world.js usa.js place-map.js street-map.js astronomy.js geography.js sw.js /usr/share/nginx/html/
COPY cleveland-map.geojson /usr/share/nginx/html/
COPY assets/ /usr/share/nginx/html/assets/
