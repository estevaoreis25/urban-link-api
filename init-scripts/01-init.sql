CREATE TABLE IF NOT EXISTS news (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index for title search
CREATE INDEX IF NOT EXISTS idx_news_title ON news(title);

-- Insert sample data
INSERT INTO news (title, description) VALUES
    ('First News', 'This is the description of the first sample news in the system.'),
    ('Second News', 'This is the description of the second sample news in the system.')
ON CONFLICT DO NOTHING;
