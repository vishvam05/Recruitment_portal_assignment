resource "aws_vpc" "recruitment_vpc" {
  cidr_block = "10.0.0.0/16"

  tags = {
    Name = "recruitment-vpc"
  }
}

resource "aws_subnet" "public_subnet" {
  vpc_id                  = aws_vpc.recruitment_vpc.id
  cidr_block              = "10.0.1.0/24"
  availability_zone       = "ap-south-1a"
  map_public_ip_on_launch = true

  tags = {
    Name = "public-subnet"
  }
}

resource "aws_internet_gateway" "igw" {
  vpc_id = aws_vpc.recruitment_vpc.id

  tags = {
    Name = "recruitment_portal"
  }
}

resource "aws_route_table" "public_rt" {
  vpc_id = aws_vpc.recruitment_vpc.id

  route {
    cidr_block = "0.0.0.0/0"
    gateway_id = aws_internet_gateway.igw.id
  }

  tags = {
    Name = "public-route-table"
  }
}

resource "aws_route_table_association" "rta" {
  subnet_id      = aws_subnet.public_subnet.id
  route_table_id = aws_route_table.public_rt.id
}