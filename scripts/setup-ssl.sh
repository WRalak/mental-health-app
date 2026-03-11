#!/bin/bash
# scripts/setup-ssl.sh

# Install Certbot
sudo apt-get update
sudo apt-get install certbot python3-certbot-nginx

# Obtain SSL certificate
sudo certbot --nginx -d mindfulspace.app -d www.mindfulspace.app

# Auto-renewal setup
sudo certbot renew --dry-run

# Add to crontab for auto-renewal
(crontab -l 2>/dev/null; echo "0 0 * * * /usr/bin/certbot renew --quiet") | crontab -

# Generate Diffie-Hellman parameters
sudo openssl dhparam -out /etc/nginx/dhparam.pem 4096

# Restart Nginx
sudo systemctl restart nginx