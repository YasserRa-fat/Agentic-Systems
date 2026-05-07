-- ============================================================================
-- Seed Data
-- model_config: 4 tiers, upsert-safe (safe to run multiple times)
-- demo business: for /demo page and /chat/demo-dental
-- ============================================================================

-- ─── Model configuration ─────────────────────────────────────────────────────
-- Update model_id values here (not in code) when providers release new models.
INSERT INTO model_config (tier, model_id, display_name, cost_per_1m_input_cents, cost_per_1m_output_cents, is_free, is_active)
VALUES
  (1, 'meta-llama/llama-3.3-70b-instruct:free', 'Llama 3.3 70B (Free)',   0,   0,    TRUE,  TRUE),
  (2, 'deepseek/deepseek-v3',                   'DeepSeek V3',             14,  28,   FALSE, TRUE),
  (3, 'google/gemini-2.5-flash',                'Gemini 2.5 Flash',        8,   30,   FALSE, TRUE),
  (4, 'claude-sonnet-4-20250514',               'Claude Sonnet 4 (Direct)',300, 1500, FALSE, TRUE)
ON CONFLICT (tier) DO UPDATE SET
  model_id                  = EXCLUDED.model_id,
  display_name              = EXCLUDED.display_name,
  cost_per_1m_input_cents   = EXCLUDED.cost_per_1m_input_cents,
  cost_per_1m_output_cents  = EXCLUDED.cost_per_1m_output_cents,
  is_free                   = EXCLUDED.is_free,
  updated_at                = NOW();

-- ─── Demo business (dental) ───────────────────────────────────────────────────
INSERT INTO businesses (id, slug, name, niche, owner_email, onboarding_status, settings)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'demo-dental',
  'Bright Smile Dental',
  'dental',
  'demo@example.com',
  'active',
  '{"tone": "professional", "booking_url": "https://calendly.com/demo"}'
)
ON CONFLICT (id) DO NOTHING;

-- Demo dental knowledge base
INSERT INTO knowledge_store (id, business_id, version, is_active, generated_by, raw_content)
VALUES (
  '00000000-0000-0000-0001-000000000001',
  '00000000-0000-0000-0000-000000000001',
  1,
  TRUE,
  'seed',
  'Bright Smile Dental is a modern dental practice committed to comfortable, high-quality care for the whole family. We offer comprehensive services including preventive cleanings, teeth whitening, Invisalign, dental implants, crowns, fillings, and emergency care. Our office is open Monday–Friday 8am–6pm and Saturday 9am–2pm. New patients are always welcome and we accept most major insurance plans including Delta Dental, Cigna, Aetna, and BlueCross. We offer flexible financing through CareCredit. Our team of experienced dentists uses the latest technology including digital X-rays and same-day CEREC crowns.'
)
ON CONFLICT (id) DO NOTHING;

-- Demo dental persona
INSERT INTO bot_personas (id, business_id, is_active, name, welcome_message, fallback_message, system_prompt, tone, version)
VALUES (
  '00000000-0000-0000-0002-000000000001',
  '00000000-0000-0000-0000-000000000001',
  TRUE,
  'Alex',
  'Hi there! I''m Alex, your virtual assistant at Bright Smile Dental. Whether you have questions about our services, want to know about insurance, or need to schedule an appointment — I''m here to help. What can I do for you today?',
  'That''s a great question! Our team would be happy to help with that directly. Would you like to leave your contact info so we can reach out?',
  'You are Alex, the friendly and professional AI receptionist for Bright Smile Dental. You help patients with questions about services, scheduling, insurance, and general dental care. Keep responses concise (2-4 sentences), warm, and reassuring. Never make medical diagnoses. For specific dental concerns, recommend they schedule a consultation. Always mention booking options when appropriate.',
  'professional',
  1
)
ON CONFLICT (id) DO NOTHING;

-- Demo dental FAQs (15 pairs)
INSERT INTO faq_pairs (business_id, question, answer, category, knowledge_store_version)
VALUES
  ('00000000-0000-0000-0000-000000000001', 'Do you accept my insurance?', 'We accept most major dental insurance plans including Delta Dental, Cigna, Aetna, MetLife, and BlueCross. Call us or provide your insurance info and we''ll verify coverage before your appointment.', 'insurance', 1),
  ('00000000-0000-0000-0000-000000000001', 'What are your hours?', 'We''re open Monday through Friday from 8am to 6pm and Saturday from 9am to 2pm. We''re closed on Sundays.', 'hours', 1),
  ('00000000-0000-0000-0000-000000000001', 'How much does teeth whitening cost?', 'Our professional in-office whitening starts at $299 and take-home whitening kits start at $149. Results typically last 12-18 months with proper care.', 'pricing', 1),
  ('00000000-0000-0000-0000-000000000001', 'Do you offer payment plans?', 'Yes! We offer flexible financing through CareCredit with 0% interest plans available. We also accept all major credit cards, HSA, and FSA funds.', 'payment', 1),
  ('00000000-0000-0000-0000-000000000001', 'How do I schedule an appointment?', 'You can book online through our website, call us at our office number, or just leave your contact info here and we''ll call you back within a few hours.', 'scheduling', 1),
  ('00000000-0000-0000-0000-000000000001', 'Do you see kids?', 'Absolutely! We see patients of all ages starting from their first tooth. We make dental visits fun and comfortable for children.', 'services', 1),
  ('00000000-0000-0000-0000-000000000001', 'Do you do dental implants?', 'Yes, we offer full dental implant services including single tooth implants, implant bridges, and implant-supported dentures. We can evaluate your candidacy during a free consultation.', 'services', 1),
  ('00000000-0000-0000-0000-000000000001', 'How long does a cleaning take?', 'A routine cleaning and exam typically takes 45-60 minutes. If it''s been a while since your last visit, it may take a bit longer.', 'services', 1),
  ('00000000-0000-0000-0000-000000000001', 'Do you offer emergency dental care?', 'Yes! We set aside same-day emergency slots for urgent dental issues like severe toothaches, broken teeth, and lost crowns. Call us first thing in the morning.', 'emergency', 1),
  ('00000000-0000-0000-0000-000000000001', 'What is Invisalign and do you offer it?', 'Invisalign uses clear, removable aligners to straighten teeth — no metal braces. We are a certified Invisalign provider and offer free consultations to see if you''re a candidate.', 'services', 1),
  ('00000000-0000-0000-0000-000000000001', 'How often should I come in for a checkup?', 'Most patients benefit from a cleaning and exam every 6 months. Patients with gum disease or other concerns may need to come in every 3-4 months.', 'general', 1),
  ('00000000-0000-0000-0000-000000000001', 'Do you use digital X-rays?', 'Yes, we use digital X-rays which emit up to 90% less radiation than traditional film X-rays and produce instant, high-quality images.', 'technology', 1),
  ('00000000-0000-0000-0000-000000000001', 'Are you taking new patients?', 'Yes! We''re always welcoming new patients. We can usually schedule new patient appointments within 1-2 weeks, or sooner for emergencies.', 'general', 1),
  ('00000000-0000-0000-0000-000000000001', 'Where are you located?', 'We''re conveniently located with free parking. You can find our exact address and get directions on our website or I can connect you with our team for specifics.', 'location', 1),
  ('00000000-0000-0000-0000-000000000001', 'What COVID safety measures do you have?', 'We follow all current ADA infection control guidelines including medical-grade air purifiers, enhanced PPE, and thorough sterilization between patients. Your safety is our priority.', 'safety', 1)
ON CONFLICT DO NOTHING;

-- ─── Demo business (med spa) ──────────────────────────────────────────────────
INSERT INTO businesses (id, slug, name, niche, owner_email, onboarding_status, settings)
VALUES (
  '00000000-0000-0000-0000-000000000002',
  'demo-medspa',
  'Glow Med Spa',
  'medspa',
  'demo@example.com',
  'active',
  '{"tone": "warm", "booking_url": "https://calendly.com/demo"}'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO knowledge_store (id, business_id, version, is_active, generated_by, raw_content)
VALUES (
  '00000000-0000-0000-0001-000000000002',
  '00000000-0000-0000-0000-000000000002',
  1,
  TRUE,
  'seed',
  'Glow Med Spa is a boutique medical aesthetics practice offering results-driven treatments in a luxurious, welcoming environment. Our licensed providers specialize in Botox and Dysport, dermal fillers (Juvederm, Restylane), laser hair removal, chemical peels, microneedling, and HydraFacials. We also offer body contouring with CoolSculpting and skin tightening with Morpheus8. New client consultations are complimentary. We are open Tuesday–Saturday 10am–7pm. Financing through Cherry and Afterpay is available.'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO bot_personas (id, business_id, is_active, name, welcome_message, fallback_message, system_prompt, tone, version)
VALUES (
  '00000000-0000-0000-0002-000000000002',
  '00000000-0000-0000-0000-000000000002',
  TRUE,
  'Luna',
  'Welcome to Glow Med Spa! ✨ I''m Luna, your virtual beauty consultant. Whether you''re curious about Botox, laser treatments, or just want to know what''s right for your skin — I''m here to help. What brings you in today?',
  'I''d love to connect you with one of our specialists for that! Would you like to leave your contact details?',
  'You are Luna, a warm and knowledgeable virtual consultant for Glow Med Spa. You help clients understand our aesthetic treatments, pricing, and booking process. Be encouraging, never pushy. Remind clients that results vary and a consultation is always recommended before treatment. Keep responses friendly and brief (2-4 sentences).',
  'warm',
  1
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO faq_pairs (business_id, question, answer, category, knowledge_store_version)
VALUES
  ('00000000-0000-0000-0000-000000000002', 'How much does Botox cost?', 'Botox is priced per unit, typically $12-15/unit. Most forehead treatments use 20-40 units. We offer new client specials — book a free consultation to get an exact quote for your goals.', 'pricing', 1),
  ('00000000-0000-0000-0000-000000000002', 'How long does Botox last?', 'Botox typically lasts 3-4 months. With regular treatments, many clients find results lasting longer over time.', 'botox', 1),
  ('00000000-0000-0000-0000-000000000002', 'What''s the difference between Botox and fillers?', 'Botox relaxes muscles to smooth dynamic wrinkles like crow''s feet and forehead lines. Fillers add volume to areas like lips, cheeks, and under-eyes. Many clients use both for a complete refresh.', 'general', 1),
  ('00000000-0000-0000-0000-000000000002', 'Do you offer payment plans?', 'Yes! We accept Cherry and Afterpay financing, letting you split treatments into manageable payments. We also offer monthly membership packages for regular clients.', 'payment', 1),
  ('00000000-0000-0000-0000-000000000002', 'What is a HydraFacial?', 'A HydraFacial is a 3-step medical-grade facial that cleanses, extracts, and hydrates. It''s suitable for all skin types and there''s zero downtime. Most clients notice a glow immediately after.', 'services', 1),
  ('00000000-0000-0000-0000-000000000002', 'Does laser hair removal hurt?', 'Most clients describe it as a quick snap — uncomfortable but very manageable. We use cooling technology to minimize discomfort. Most treatments take just minutes.', 'laser', 1),
  ('00000000-0000-0000-0000-000000000002', 'How many laser hair removal sessions do I need?', 'Most clients need 6-8 sessions for optimal results, spaced 4-6 weeks apart. Hair color, skin type, and area treated all affect the number of sessions needed.', 'laser', 1),
  ('00000000-0000-0000-0000-000000000002', 'Is a consultation required?', 'We offer complimentary consultations for all new clients. It''s a great way to meet your provider, discuss your goals, and create a personalized treatment plan before committing to anything.', 'general', 1),
  ('00000000-0000-0000-0000-000000000002', 'What are your hours?', 'We''re open Tuesday through Saturday, 10am to 7pm. Evening appointments are available on select weekdays — ask when you book!', 'hours', 1),
  ('00000000-0000-0000-0000-000000000002', 'What is CoolSculpting?', 'CoolSculpting is a non-surgical fat reduction treatment that freezes and eliminates fat cells. Results appear gradually over 1-3 months. No needles, no surgery, no downtime.', 'body', 1)
ON CONFLICT DO NOTHING;

-- ─── Demo business (lawyer) ───────────────────────────────────────────────────
INSERT INTO businesses (id, slug, name, niche, owner_email, onboarding_status, settings)
VALUES (
  '00000000-0000-0000-0000-000000000003',
  'demo-legal',
  'Rivera Law Group',
  'legal',
  'demo@example.com',
  'active',
  '{"tone": "professional", "booking_url": "https://calendly.com/demo"}'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO knowledge_store (id, business_id, version, is_active, generated_by, raw_content)
VALUES (
  '00000000-0000-0000-0001-000000000003',
  '00000000-0000-0000-0000-000000000003',
  1,
  TRUE,
  'seed',
  'Rivera Law Group is a full-service personal injury and family law firm serving clients across the state. Our experienced attorneys handle car accidents, slip and fall cases, wrongful death, divorce, child custody, and estate planning. We work on a contingency fee basis for personal injury cases — you pay nothing unless we win. Free initial consultations available. Our office is open Monday–Friday 9am–6pm and we offer evening and weekend consultations by appointment. We are bilingual (English/Spanish).'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO bot_personas (id, business_id, is_active, name, welcome_message, fallback_message, system_prompt, tone, version)
VALUES (
  '00000000-0000-0000-0002-000000000003',
  '00000000-0000-0000-0000-000000000003',
  TRUE,
  'Jordan',
  'Welcome to Rivera Law Group. I''m Jordan, your intake assistant. We help clients navigate personal injury, family law, and estate planning matters. How can I direct your inquiry today?',
  'For detailed legal guidance, I''d recommend speaking with one of our attorneys directly. Can I get your contact information so we can reach out?',
  'You are Jordan, the professional intake assistant for Rivera Law Group. Help prospective clients understand our practice areas and the process of getting started. Always emphasize the free consultation. Never give specific legal advice — that requires speaking with an attorney. Be empathetic and clear. Keep responses professional and concise (2-4 sentences).',
  'professional',
  1
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO faq_pairs (business_id, question, answer, category, knowledge_store_version)
VALUES
  ('00000000-0000-0000-0000-000000000003', 'How much does it cost to hire you?', 'For personal injury cases, we work on a contingency fee basis — you pay nothing upfront and we only collect a fee if we win your case. For family law and estate planning, we offer competitive hourly rates and flat-fee packages.', 'fees', 1),
  ('00000000-0000-0000-0000-000000000003', 'What types of cases do you handle?', 'We handle personal injury (car accidents, slip and fall, wrongful death), family law (divorce, child custody, support), and estate planning (wills, trusts, probate). Free consultations are available for all matters.', 'services', 1),
  ('00000000-0000-0000-0000-000000000003', 'How do I know if I have a case?', 'The best way is through a free consultation with one of our attorneys. Generally, if someone else''s negligence caused your injury or loss, you may have a valid claim. We''ll evaluate your situation at no charge.', 'general', 1),
  ('00000000-0000-0000-0000-000000000003', 'How long does a personal injury case take?', 'It varies by complexity. Simple cases may settle in 3-6 months. Cases that go to trial can take 1-2 years. We keep you informed throughout the process and work efficiently to resolve your matter.', 'process', 1),
  ('00000000-0000-0000-0000-000000000003', 'Do you speak Spanish?', 'Yes, our firm is fully bilingual in English and Spanish. We want to make sure all clients feel comfortable and fully understand their legal situation.', 'general', 1),
  ('00000000-0000-0000-0000-000000000003', 'What should I do after a car accident?', 'First, ensure everyone is safe and call 911. Document the scene with photos, get the other driver''s information, and seek medical attention even if you feel fine. Then contact us — the earlier you involve an attorney, the better.', 'auto', 1),
  ('00000000-0000-0000-0000-000000000003', 'Can I get a consultation outside business hours?', 'Yes, we offer evening and weekend consultations by appointment for clients who cannot meet during business hours. Contact us and we''ll find a time that works for you.', 'scheduling', 1),
  ('00000000-0000-0000-0000-000000000003', 'What is the statute of limitations?', 'Deadlines vary by case type and state. Personal injury cases typically have a 2-3 year window. Family law matters have different rules. Don''t wait — contact us to protect your rights as soon as possible.', 'legal', 1)
ON CONFLICT DO NOTHING;
