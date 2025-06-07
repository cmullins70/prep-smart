-- Create geographic risks table
CREATE TABLE IF NOT EXISTS geographic_risks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  state VARCHAR(50) NOT NULL,
  risk_type VARCHAR(100) NOT NULL,
  risk_level VARCHAR(20) NOT NULL,
  priority INTEGER NOT NULL,
  likelihood INTEGER NOT NULL CHECK (likelihood >= 0 AND likelihood <= 100),
  impact INTEGER NOT NULL CHECK (impact >= 0 AND impact <= 100),
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create universal risks table
CREATE TABLE IF NOT EXISTS universal_risks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  risk_type VARCHAR(100) NOT NULL,
  risk_level VARCHAR(20) NOT NULL,
  base_priority INTEGER NOT NULL,
  base_likelihood INTEGER NOT NULL CHECK (base_likelihood >= 0 AND base_likelihood <= 100),
  base_impact INTEGER NOT NULL CHECK (base_impact >= 0 AND base_impact <= 100),
  special_needs_modifier BOOLEAN DEFAULT FALSE,
  pets_modifier BOOLEAN DEFAULT FALSE,
  family_size_modifier BOOLEAN DEFAULT FALSE,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create user assessments table
CREATE TABLE IF NOT EXISTS user_assessments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID,
  location_data JSONB NOT NULL,
  family_data JSONB NOT NULL,
  selected_risks TEXT[] NOT NULL,
  assessment_results JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert geographic risk data
INSERT INTO geographic_risks (state, risk_type, risk_level, priority, likelihood, impact, description) VALUES
-- California
('california', 'Earthquake', 'High', 1, 70, 90, 'High seismic activity along major fault lines'),
('california', 'Wildfire', 'High', 1, 80, 75, 'Dry climate and vegetation create high fire risk'),

-- Oregon
('oregon', 'Earthquake', 'Medium', 2, 50, 85, 'Cascadia Subduction Zone earthquake risk'),
('oregon', 'Wildfire', 'High', 1, 75, 70, 'Forest fires common in dry seasons'),

-- Washington
('washington', 'Earthquake', 'High', 1, 65, 90, 'Cascadia Subduction Zone and local faults'),
('washington', 'Wildfire', 'Medium', 2, 60, 65, 'Forest fire risk in eastern regions'),

-- Florida
('florida', 'Hurricane', 'High', 1, 85, 80, 'Atlantic hurricane season impacts'),
('florida', 'Flood', 'Medium', 2, 60, 60, 'Storm surge and heavy rainfall flooding'),

-- Texas
('texas', 'Hurricane', 'Medium', 2, 40, 75, 'Gulf Coast hurricane impacts'),
('texas', 'Tornado', 'High', 1, 70, 70, 'Part of Tornado Alley with severe weather'),

-- Louisiana
('louisiana', 'Hurricane', 'High', 1, 80, 85, 'Gulf Coast hurricane corridor'),
('louisiana', 'Flood', 'High', 1, 75, 65, 'Below sea level areas and storm surge'),

-- Oklahoma
('oklahoma', 'Tornado', 'High', 1, 85, 75, 'Heart of Tornado Alley'),
('oklahoma', 'Severe Weather', 'High', 1, 90, 50, 'Frequent severe thunderstorms'),

-- Kansas
('kansas', 'Tornado', 'High', 1, 80, 70, 'Tornado Alley severe weather'),
('kansas', 'Severe Weather', 'Medium', 2, 85, 45, 'Hail and wind storms'),

-- Minnesota
('minnesota', 'Winter Storm', 'High', 1, 90, 60, 'Severe winter weather and blizzards'),
('minnesota', 'Power Outage', 'Medium', 2, 70, 55, 'Winter storm related outages'),

-- Wisconsin
('wisconsin', 'Winter Storm', 'High', 1, 85, 55, 'Heavy snow and ice storms'),
('wisconsin', 'Power Outage', 'Medium', 2, 65, 50, 'Weather related power failures');

-- Insert universal risk data
INSERT INTO universal_risks (risk_type, risk_level, base_priority, base_likelihood, base_impact, special_needs_modifier, pets_modifier, family_size_modifier, description) VALUES
('Economic Crisis', 'Medium', 3, 30, 70, FALSE, FALSE, TRUE, 'Economic downturns affecting supply chains'),
('Medical Emergency', 'Medium', 3, 40, 60, TRUE, FALSE, TRUE, 'Health emergencies requiring immediate care'),
('Nuclear War', 'Low', 5, 5, 100, FALSE, FALSE, FALSE, 'Nuclear conflict scenario'),
('Pandemic', 'Medium', 3, 20, 85, TRUE, FALSE, TRUE, 'Disease outbreak affecting communities'),
('Cyber Attack', 'Medium', 3, 50, 65, FALSE, FALSE, FALSE, 'Infrastructure cyber attacks'),
('Pet Emergency', 'Medium', 2, 45, 40, FALSE, TRUE, FALSE, 'Pet-specific emergency situations'),
('Power Outage', 'Medium', 2, 60, 50, FALSE, FALSE, FALSE, 'Extended power grid failures'),
('Severe Weather', 'Medium', 2, 70, 45, FALSE, FALSE, FALSE, 'General severe weather events');

-- Enable realtime
alter publication supabase_realtime add table geographic_risks;
alter publication supabase_realtime add table universal_risks;
alter publication supabase_realtime add table user_assessments;
