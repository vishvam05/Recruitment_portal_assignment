#!/bin/bash

# Update system
yum update -y

# Install packages
yum install -y httpd nginx git

# Configure Apache to run on port 8080
sed -i 's/Listen 80/Listen 8080/' /etc/httpd/conf/httpd.conf

# Start Apache
systemctl enable httpd
systemctl start httpd

# Clone repository
cd /tmp
git clone https://github.com/vishvam05/Recruitment_portal_assignment.git

# Copy files to web root
cp -r Recruitment_portal_assignment/* /var/www/html/

# Configure Nginx reverse proxy
cat > /etc/nginx/conf.d/booking.conf <<EOF
server {
    listen 80;
    server_name _;

    location / {
        proxy_pass http://localhost:8080;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
    }
}
EOF

# Start Nginx
systemctl enable nginx
systemctl restart nginx

# Set permissions
chown -R apache:apache /var/www/html
chmod -R 755 /var/www/html

echo "Deployment completed successfully" > /home/ec2-user/deployment.log