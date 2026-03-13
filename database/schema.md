# Database Schema (Google Sheets / SQLite)

## Table: schools
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary Key |
| school_name | TEXT | Name of the school |
| province | TEXT | Province |
| type | TEXT | School type (Special, Center, Welfare) |
| latitude | REAL | Map latitude |
| longitude | REAL | Map longitude |
| phone | TEXT | Contact phone |
| email | TEXT | Contact email |

## Table: incidents
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary Key |
| school_id | INTEGER | Foreign Key (schools.id) |
| category | TEXT | Incident category |
| subcategory | TEXT | Detailed category |
| description | TEXT | Description of event |
| incident_date | TEXT | Date of incident (ISO) |
| status | TEXT | pending, resolved, investigating |
| image_url | TEXT | URL to attached image |

## Table: users
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary Key |
| name | TEXT | Full name |
| role | TEXT | Admin Central, Regional Office, School User |
| username | TEXT | Unique username |
| password_hash | TEXT | Hashed password |
| school_id | INTEGER | Associated school (for School User) |

## Table: news
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary Key |
| title | TEXT | News title |
| image | TEXT | Hero image URL |
| content | TEXT | News body content |
| date | TEXT | Publication date |

## Table: documents
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary Key |
| title | TEXT | Document title |
| file_url | TEXT | URL to file |
| date | TEXT | Upload date |
