--
-- PostgreSQL database dump
--

-- Dumped from database version 17.5
-- Dumped by pg_dump version 17.5

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: AppointmentStatus; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."AppointmentStatus" AS ENUM (
    'BOOKED',
    'COMPLETED',
    'CANCELLED',
    'NO_SHOW'
);


ALTER TYPE public."AppointmentStatus" OWNER TO postgres;

--
-- Name: LabBookingStatus; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."LabBookingStatus" AS ENUM (
    'BOOKED',
    'SAMPLE_COLLECTED',
    'COMPLETED',
    'CANCELLED'
);


ALTER TYPE public."LabBookingStatus" OWNER TO postgres;

--
-- Name: OrderStatus; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."OrderStatus" AS ENUM (
    'PLACED',
    'PROCESSING',
    'FULFILLED',
    'CANCELLED'
);


ALTER TYPE public."OrderStatus" OWNER TO postgres;

--
-- Name: UserRole; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."UserRole" AS ENUM (
    'PATIENT',
    'DOCTOR',
    'PHARMACIST',
    'ADMIN'
);


ALTER TYPE public."UserRole" OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: Appointment; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Appointment" (
    id text NOT NULL,
    "patientId" text NOT NULL,
    "doctorId" text NOT NULL,
    date date NOT NULL,
    "startTime" text NOT NULL,
    "endTime" text NOT NULL,
    status public."AppointmentStatus" DEFAULT 'BOOKED'::public."AppointmentStatus" NOT NULL,
    reason text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Appointment" OWNER TO postgres;

--
-- Name: Doctor; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Doctor" (
    id text NOT NULL,
    "userId" text NOT NULL,
    specialization text NOT NULL,
    qualification text NOT NULL,
    experience integer NOT NULL,
    "consultationFee" numeric(10,2) NOT NULL,
    bio text,
    "availableFrom" text DEFAULT '09:00'::text NOT NULL,
    "availableTo" text DEFAULT '17:00'::text NOT NULL,
    "slotDuration" integer DEFAULT 30 NOT NULL,
    "isAvailable" boolean DEFAULT true NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "weeklyOff" text[] DEFAULT ARRAY[]::text[]
);


ALTER TABLE public."Doctor" OWNER TO postgres;

--
-- Name: LabBooking; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."LabBooking" (
    id text NOT NULL,
    "patientId" text NOT NULL,
    "doctorId" text,
    "labTestId" text NOT NULL,
    date date NOT NULL,
    status public."LabBookingStatus" DEFAULT 'BOOKED'::public."LabBookingStatus" NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "reportUrl" text
);


ALTER TABLE public."LabBooking" OWNER TO postgres;

--
-- Name: LabTest; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."LabTest" (
    id text NOT NULL,
    name text NOT NULL,
    description text,
    price numeric(10,2) NOT NULL,
    duration text,
    "isAvailable" boolean DEFAULT true NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."LabTest" OWNER TO postgres;

--
-- Name: Medicine; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Medicine" (
    id text NOT NULL,
    name text NOT NULL,
    description text,
    category text,
    manufacturer text,
    price numeric(10,2) NOT NULL,
    stock integer DEFAULT 0 NOT NULL,
    "expiryDate" timestamp(3) without time zone NOT NULL,
    "isDeleted" boolean DEFAULT false NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Medicine" OWNER TO postgres;

--
-- Name: Order; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Order" (
    id text NOT NULL,
    "patientId" text NOT NULL,
    status public."OrderStatus" DEFAULT 'PLACED'::public."OrderStatus" NOT NULL,
    total numeric(10,2) NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Order" OWNER TO postgres;

--
-- Name: OrderItem; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."OrderItem" (
    id text NOT NULL,
    "orderId" text NOT NULL,
    "medicineId" text NOT NULL,
    quantity integer NOT NULL,
    "unitPrice" numeric(10,2) NOT NULL
);


ALTER TABLE public."OrderItem" OWNER TO postgres;

--
-- Name: Patient; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Patient" (
    id text NOT NULL,
    "userId" text NOT NULL,
    age integer,
    gender text,
    address text,
    "bloodGroup" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."Patient" OWNER TO postgres;

--
-- Name: Prescription; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Prescription" (
    id text NOT NULL,
    "appointmentId" text NOT NULL,
    "doctorId" text NOT NULL,
    "patientId" text NOT NULL,
    diagnosis text NOT NULL,
    notes text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."Prescription" OWNER TO postgres;

--
-- Name: PrescriptionItem; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."PrescriptionItem" (
    id text NOT NULL,
    "prescriptionId" text NOT NULL,
    "medicineName" text NOT NULL,
    dosage text NOT NULL,
    frequency text NOT NULL,
    duration text NOT NULL,
    instructions text
);


ALTER TABLE public."PrescriptionItem" OWNER TO postgres;

--
-- Name: Review; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Review" (
    id text NOT NULL,
    "patientId" text NOT NULL,
    "doctorId" text NOT NULL,
    rating integer NOT NULL,
    comment text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."Review" OWNER TO postgres;

--
-- Name: User; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."User" (
    id text NOT NULL,
    name text NOT NULL,
    email text NOT NULL,
    password text NOT NULL,
    phone text NOT NULL,
    role public."UserRole" NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."User" OWNER TO postgres;

--
-- Name: _prisma_migrations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public._prisma_migrations (
    id character varying(36) NOT NULL,
    checksum character varying(64) NOT NULL,
    finished_at timestamp with time zone,
    migration_name character varying(255) NOT NULL,
    logs text,
    rolled_back_at timestamp with time zone,
    started_at timestamp with time zone DEFAULT now() NOT NULL,
    applied_steps_count integer DEFAULT 0 NOT NULL
);


ALTER TABLE public._prisma_migrations OWNER TO postgres;

--
-- Data for Name: Appointment; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Appointment" (id, "patientId", "doctorId", date, "startTime", "endTime", status, reason, "createdAt", "updatedAt") FROM stdin;
1152f74f-89e4-4bf6-b295-bb5253b655ab	93a5f878-4958-4398-9177-aa98a65cb58c	64617c35-07a0-4f39-a39a-3e3959705862	2026-12-07	09:00	09:30	CANCELLED	Regular cardiology consultation	2026-12-05 10:36:49.508	2026-12-05 10:39:40.668
3b1e9eda-01f7-44f2-a5af-f408dbfe856d	93a5f878-4958-4398-9177-aa98a65cb58c	64617c35-07a0-4f39-a39a-3e3959705862	2026-12-07	09:00	09:30	CANCELLED	Regular cardiology consultation	2026-12-05 10:41:15.465	2026-12-05 10:44:15.254
e136e7d1-b90a-41a0-8273-bd8592d57b92	93a5f878-4958-4398-9177-aa98a65cb58c	64617c35-07a0-4f39-a39a-3e3959705862	2026-12-07	10:00	10:30	COMPLETED	Doctor queue testing	2026-12-05 10:47:46.771	2026-12-05 10:52:28.81
00871967-bf8c-43b1-9cf3-eaf254c04a75	93a5f878-4958-4398-9177-aa98a65cb58c	64617c35-07a0-4f39-a39a-3e3959705862	2026-12-06	12:30	13:00	COMPLETED	\N	2026-12-06 06:42:28.775	2026-12-06 07:35:13.434
e4737861-eab8-4ffa-b28f-54c849031061	64cb98b9-338f-42f0-aa7b-3f599e4ad4e0	64617c35-07a0-4f39-a39a-3e3959705862	2026-11-17	09:00	09:30	COMPLETED	Routine cardiac consultation	2026-12-07 06:07:51.729	2026-12-07 06:07:51.729
beaa6f8f-e939-43b3-a734-059e57419038	ed77dfef-b14e-4f05-80e8-45841d1121a1	29c46119-ca45-4a34-8773-23473f452165	2026-11-19	09:30	10:00	COMPLETED	Skin allergy consultation	2026-12-07 06:07:51.737	2026-12-07 06:07:51.737
769de17d-2b8f-4813-93a8-33d88039a63d	e438c3d8-a1ac-4d71-9925-046c0985956f	e6e208f3-1a34-4cb1-90e0-ce5bf34fd18d	2026-11-21	10:00	10:30	COMPLETED	Child wellness check	2026-12-07 06:07:51.74	2026-12-07 06:07:51.74
934fb918-8331-4e7b-a0d5-b2b37872b8d0	061ca278-64bf-4222-ba21-7ade206cf0d7	3784563b-a415-4950-80d2-1b6053054f18	2026-11-23	10:30	11:00	COMPLETED	Knee pain	2026-12-07 06:07:51.743	2026-12-07 06:07:51.743
12ac6765-a1c3-455a-8aa0-c1faa7385bdb	4a231918-ff11-47fd-a45a-7d9fb5fd5784	c207c5b6-9a43-4101-904e-feb2f99a7b01	2026-11-25	11:00	11:30	COMPLETED	General health check-up	2026-12-07 06:07:51.746	2026-12-07 06:07:51.746
9b795561-d522-490a-8103-5967ed7345b5	497b1df8-650c-47f5-8c48-0fcca71f79b7	5370fa1b-0719-4aa5-9709-fc3e89b7cd21	2026-11-27	11:30	12:00	COMPLETED	Recurring headaches	2026-12-07 06:07:51.748	2026-12-07 06:07:51.748
3181ab67-3fca-4873-b93b-25862195dcfc	8c95ecb1-4403-4653-967c-c9428c2cc982	64617c35-07a0-4f39-a39a-3e3959705862	2026-11-29	12:00	12:30	NO_SHOW	Follow-up consultation	2026-12-07 06:07:51.751	2026-12-07 06:07:51.751
0b43fb56-4b60-454b-b3a0-e32cc66b0604	b6d00536-6e05-480a-a9de-e8cdf2b9eeff	29c46119-ca45-4a34-8773-23473f452165	2026-12-01	12:30	13:00	NO_SHOW	Skin irritation	2026-12-07 06:07:51.754	2026-12-07 06:07:51.754
12bee5a1-de82-4b88-be63-803ab19000e5	0d35dcaf-9f4d-4743-a874-b23a50483857	e6e208f3-1a34-4cb1-90e0-ce5bf34fd18d	2026-12-03	13:00	13:30	CANCELLED	Routine check-up	2026-12-07 06:07:51.757	2026-12-07 06:07:51.757
dc67dd4e-7594-4b2b-855b-8d3a32094714	64cb98b9-338f-42f0-aa7b-3f599e4ad4e0	3784563b-a415-4950-80d2-1b6053054f18	2026-12-09	09:00	09:30	BOOKED	Back pain consultation	2026-12-07 06:07:51.76	2026-12-07 06:07:51.76
1fb720fa-e1d5-48e2-b91e-0616ba6ab441	ed77dfef-b14e-4f05-80e8-45841d1121a1	c207c5b6-9a43-4101-904e-feb2f99a7b01	2026-12-10	09:30	10:00	BOOKED	Fever and fatigue	2026-12-07 06:07:51.763	2026-12-07 06:07:51.763
02e4f23f-02d4-4da4-9894-721ba1f67d43	e438c3d8-a1ac-4d71-9925-046c0985956f	5370fa1b-0719-4aa5-9709-fc3e89b7cd21	2026-12-11	10:00	10:30	BOOKED	Migraine follow-up	2026-12-07 06:07:51.765	2026-12-07 06:07:51.765
1de6eee2-e45c-450a-a104-86ce363493ed	061ca278-64bf-4222-ba21-7ade206cf0d7	64617c35-07a0-4f39-a39a-3e3959705862	2026-12-12	10:30	11:00	BOOKED	Heart health follow-up	2026-12-07 06:07:51.767	2026-12-07 06:07:51.767
4d502683-e295-4c5b-abf3-4c65533a0387	4a231918-ff11-47fd-a45a-7d9fb5fd5784	29c46119-ca45-4a34-8773-23473f452165	2026-12-13	11:00	11:30	BOOKED	Dermatology follow-up	2026-12-07 06:07:51.77	2026-12-07 06:07:51.77
1c5d6798-4249-4b08-af86-ba35a9dbb5ea	93a5f878-4958-4398-9177-aa98a65cb58c	64617c35-07a0-4f39-a39a-3e3959705862	2026-12-11	11:30	12:00	BOOKED	\N	2026-12-07 07:34:45.348	2026-12-07 07:34:45.348
ce17ab05-1113-4b9e-a2f5-2a74502c0841	93a5f878-4958-4398-9177-aa98a65cb58c	64617c35-07a0-4f39-a39a-3e3959705862	2026-12-07	09:30	10:00	COMPLETED	\N	2026-12-06 06:51:05.02	2026-12-07 07:36:12.192
1d91ee85-7587-4bab-9e26-d3d45edb2669	93a5f878-4958-4398-9177-aa98a65cb58c	64617c35-07a0-4f39-a39a-3e3959705862	2026-12-11	12:30	13:00	COMPLETED	\N	2026-12-07 08:01:43.033	2026-12-07 08:02:19.562
6d06247b-7acc-4876-adcb-014fec767679	497b1df8-650c-47f5-8c48-0fcca71f79b7	e6e208f3-1a34-4cb1-90e0-ce5bf34fd18d	2026-12-14	11:30	12:00	CANCELLED	Child wellness follow-up	2026-12-07 06:07:51.773	2026-12-07 08:05:28.904
b7eeb967-f0df-4084-9629-8fa450e8b26a	93a5f878-4958-4398-9177-aa98a65cb58c	64617c35-07a0-4f39-a39a-3e3959705862	2026-12-10	11:30	12:00	COMPLETED	\N	2026-12-07 08:14:03.412	2026-12-07 08:15:47.557
\.


--
-- Data for Name: Doctor; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Doctor" (id, "userId", specialization, qualification, experience, "consultationFee", bio, "availableFrom", "availableTo", "slotDuration", "isAvailable", "createdAt", "weeklyOff") FROM stdin;
64617c35-07a0-4f39-a39a-3e3959705862	b02be276-aae3-4e19-b4bd-3625a65fbb64	Cardiology	MBBS, MD Cardiology	14	800.00	Experienced cardiologist providing comprehensive heart care.	09:00	17:00	30	t	2026-12-05 10:05:38.359	{SUNDAY}
29c46119-ca45-4a34-8773-23473f452165	4097af8c-63e4-4bfd-bf26-09c82924074e	Dermatology	MBBS, MD Dermatology	10	650.00	Specialist in clinical and medical dermatology.	09:00	17:00	30	t	2026-12-07 06:07:48.216	{SUNDAY}
e6e208f3-1a34-4cb1-90e0-ce5bf34fd18d	bd9b1b53-9ba1-45a6-8fa9-d14ab0f5237f	Pediatrics	MBBS, MD Pediatrics	9	600.00	Provides healthcare for infants and children.	09:00	17:00	30	t	2026-12-07 06:07:48.512	{SUNDAY}
3784563b-a415-4950-80d2-1b6053054f18	12e289fa-cb20-4581-b41d-80e04501b84e	Orthopedics	MBBS, MS Orthopedics	12	750.00	Specialist in bone and joint conditions.	09:00	17:00	30	t	2026-12-07 06:07:48.772	{SUNDAY}
c207c5b6-9a43-4101-904e-feb2f99a7b01	656759b5-f729-4bcf-b307-622c87384014	General Medicine	MBBS, MD General Medicine	8	500.00	Provides primary and general medical care.	09:00	17:00	30	t	2026-12-07 06:07:49.032	{SUNDAY}
5370fa1b-0719-4aa5-9709-fc3e89b7cd21	7d6e735e-c444-4dfd-83e4-962dfaa54ba6	Neurology	MBBS, DM Neurology	11	900.00	Specialist in neurological assessment and treatment.	09:00	17:00	30	t	2026-12-07 06:07:49.291	{SUNDAY}
\.


--
-- Data for Name: LabBooking; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."LabBooking" (id, "patientId", "doctorId", "labTestId", date, status, "createdAt", "reportUrl") FROM stdin;
49e9d9a5-756c-4941-96f6-c600c9c0cb9f	93a5f878-4958-4398-9177-aa98a65cb58c	64617c35-07a0-4f39-a39a-3e3959705862	3eefe179-3a5d-4688-b6a2-28b0d96ea737	2026-12-08	BOOKED	2026-12-05 18:17:45.554	\N
1029747b-ad18-40cf-8942-67b428395dd2	93a5f878-4958-4398-9177-aa98a65cb58c	\N	1dd24084-744f-441c-8c63-23a38f9c6bf0	2026-12-07	COMPLETED	2026-12-05 18:14:28.999	https://example.com/reports/cbc-report.pdf
3cd5160e-62f8-4801-8ed5-8fe0e1b317e9	93a5f878-4958-4398-9177-aa98a65cb58c	\N	1dd24084-744f-441c-8c63-23a38f9c6bf0	2026-12-09	BOOKED	2026-12-06 11:15:36.087	\N
51397e82-9215-4827-891c-cb48612b9484	93a5f878-4958-4398-9177-aa98a65cb58c	64617c35-07a0-4f39-a39a-3e3959705862	1dd24084-744f-441c-8c63-23a38f9c6bf0	2026-12-09	BOOKED	2026-12-06 11:21:39.528	\N
\.


--
-- Data for Name: LabTest; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."LabTest" (id, name, description, price, duration, "isAvailable", "createdAt") FROM stdin;
1dd24084-744f-441c-8c63-23a38f9c6bf0	Complete Blood Count (CBC)	Measures blood cells and haemoglobin.	450.00	Same day	t	2026-12-05 18:12:10.718
711daaab-c93d-4b24-b94b-601e0e979ca1	Lipid Profile	Measures cholesterol and triglycerides.	600.00	24 hours	t	2026-12-05 18:12:53.032
3eefe179-3a5d-4688-b6a2-28b0d96ea737	HbA1c	Assesses average blood glucose.	500.00	24 hours	t	2026-12-05 18:12:59.229
e84618c4-5adb-438d-a8ad-1a84c9a65d95	Liver Function Test (LFT)	Assesses liver health.	700.00	24 hours	t	2026-12-05 18:13:05.064
4ff57390-9f4f-456a-8330-01721b996413	Thyroid Profile	Measures thyroid hormone levels.	550.00	24 hours	t	2026-12-05 18:13:10.409
3cf5dea5-3cd3-4ff5-86d0-a1fde92ec390	Vitamin D	Measures vitamin D levels.	900.00	48 hours	t	2026-12-05 18:13:16.716
45df8191-7df0-4acb-818b-e5ebbd72d45f	Kidney Function Test (KFT)	Assesses kidney function.	650.00	24 hours	t	2026-12-07 06:07:51.714
bed5d314-5a5e-40fa-a23e-595e39bc417e	Urine Routine	Routine urine examination.	250.00	Same day	t	2026-12-07 06:07:51.718
\.


--
-- Data for Name: Medicine; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Medicine" (id, name, description, category, manufacturer, price, stock, "expiryDate", "isDeleted", "createdAt", "updatedAt") FROM stdin;
cad2253b-a32a-4c23-ba49-e4a3197fe3fe	Paracetamol 500mg	\N	Fever	\N	10.00	20	2027-11-07 00:00:00	f	2026-12-06 19:43:24.382	2026-12-06 19:50:58.299
e0c76555-6cbe-449f-b74f-465643b4c6b1	Paracetamol 500mg	Pain and fever relief	Analgesic	MediPharm	30.00	50	2028-12-06 06:07:51.597	f	2026-12-05 17:43:54.499	2026-12-07 06:07:51.621
cefcf359-006c-4498-8008-89028992b6c8	Azithromycin 500mg	Antibiotic medicine	Antibiotic	MediPharm	85.00	0	2028-04-20 06:07:51.632	f	2026-12-07 06:07:51.635	2026-12-07 06:07:51.635
d9e35391-0c70-49aa-8fa5-e0ce548f1eec	Vitamin C 500mg	Vitamin C supplement	Supplement	NutriCare	40.00	75	2029-02-14 06:07:51.637	f	2026-12-07 06:07:51.638	2026-12-07 06:07:51.638
648dbc56-6bc7-422e-8c71-27424cd7f77c	Omeprazole 20mg	Reduces stomach acid	Antacid	Wellness Labs	55.00	42	2028-11-06 06:07:51.64	f	2026-12-07 06:07:51.642	2026-12-07 06:07:51.642
8fca24d3-9646-49ea-8edb-938157348730	Metformin 500mg	Blood glucose management	Antidiabetic	CareMed	25.00	100	2029-05-25 06:07:51.644	f	2026-12-07 06:07:51.647	2026-12-07 06:07:51.647
fd80a48b-4f89-42db-8151-cdbea1f56809	Atorvastatin 10mg	Cholesterol management	Cardiovascular	CareMed	65.00	32	2029-04-05 06:07:51.649	f	2026-12-07 06:07:51.652	2026-12-07 06:07:51.652
22ab04b1-f99b-4f0b-963c-b5e1f91ab3dc	ORS Sachet	Oral rehydration salts	Electrolyte	LifeCare	20.00	120	2029-07-14 06:07:51.658	f	2026-12-07 06:07:51.66	2026-12-07 06:07:51.66
b2a08a37-5f8b-4716-be2e-508e06d035a0	Pantoprazole 40mg	Reduces stomach acid	Antacid	HealthPlus	48.00	60	2029-01-25 06:07:51.662	f	2026-12-07 06:07:51.664	2026-12-07 06:07:51.664
68afb8fa-e501-4b82-a104-d8a36ba53a90	Montelukast 10mg	Allergy management	Antihistamine	Wellness Labs	72.00	25	2028-09-17 06:07:51.666	f	2026-12-07 06:07:51.668	2026-12-07 06:07:51.668
a49891e2-26ea-4a18-a2d3-4c1c84be735a	Ibuprofen 400mg	Pain and inflammation relief	Analgesic	MediPharm	35.00	45	2028-11-26 06:07:51.669	f	2026-12-07 06:07:51.671	2026-12-07 06:07:51.671
dacf8403-c342-4c22-b57b-2d823b856dac	Cough Syrup 100ml	Cough relief	Cough and Cold	LifeCare	90.00	18	2028-04-20 06:07:51.675	f	2026-12-07 06:07:51.676	2026-12-07 06:07:51.676
5832772e-0d66-4493-bda3-acfe72921df9	Levocetirizine 5mg	Allergy relief	Antihistamine	HealthPlus	28.00	3	2029-02-14 06:07:51.678	f	2026-12-07 06:07:51.679	2026-12-07 06:07:51.679
251d0540-ad91-4116-b912-deeb9138a0fe	Vitamin B12	Vitamin B12 supplement	Supplement	NutriCare	110.00	0	2029-04-05 06:07:51.684	f	2026-12-07 06:07:51.685	2026-12-07 06:07:51.685
eb47f6db-eb47-4a21-9dd8-53f059d0ea99	Diclofenac Gel 30g	Topical pain relief	Pain Relief	LifeCare	75.00	22	2028-11-06 06:07:51.687	f	2026-12-07 06:07:51.688	2026-12-07 06:07:51.688
ce240e31-7f7d-46e5-91c9-59c49a920e38	Amlodipine 5mg	Blood pressure management	Cardiovascular	MediPharm	22.00	7	2028-12-26 06:07:51.654	f	2026-12-07 06:07:51.656	2026-12-07 08:03:16.456
e0f8b438-e0bf-4a9d-9342-3af228e10b2d	Amoxicillin 500mg	Antibiotic medicine	Antibiotic	CareMed	68.00	39	2028-09-17 06:07:51.681	f	2026-12-07 06:07:51.683	2026-12-07 08:03:16.458
181c2ae0-936f-4ab1-80cd-d17ca3cc3ee2	Calcium + D3	Calcium and vitamin D supplement	Supplement	NutriCare	95.00	37	2029-05-25 06:07:51.672	f	2026-12-07 06:07:51.674	2026-12-07 08:16:55.497
fdcc8a6a-1d42-4828-ac0d-d549f944cab2	Cetirizine 10mg	Allergy relief	Antihistamine	HealthPlus	15.00	4	2028-07-29 06:07:51.629	f	2026-12-05 17:45:23.911	2026-12-07 08:16:55.502
\.


--
-- Data for Name: Order; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Order" (id, "patientId", status, total, "createdAt", "updatedAt") FROM stdin;
a2d99064-6976-4ab9-aaab-7cf800a1c9a6	93a5f878-4958-4398-9177-aa98a65cb58c	PLACED	60.00	2026-12-05 17:50:52.647	2026-12-05 17:50:52.647
42438a2a-8a65-4716-957f-6a05a3897653	93a5f878-4958-4398-9177-aa98a65cb58c	PLACED	60.00	2026-12-05 17:58:54.892	2026-12-05 17:58:54.892
7ff8fd64-9593-4489-bdb8-42c6384283ab	93a5f878-4958-4398-9177-aa98a65cb58c	FULFILLED	75.00	2026-12-06 10:13:35.549	2026-12-06 19:40:34.778
79e23c85-664a-4879-a21a-be63e17b473c	93a5f878-4958-4398-9177-aa98a65cb58c	PLACED	90.00	2026-12-07 08:03:16.47	2026-12-07 08:03:16.47
13d61e57-f0cc-4520-bb8e-afa1dca54fc3	93a5f878-4958-4398-9177-aa98a65cb58c	FULFILLED	110.00	2026-12-07 08:16:55.511	2026-12-07 08:17:41.367
\.


--
-- Data for Name: OrderItem; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."OrderItem" (id, "orderId", "medicineId", quantity, "unitPrice") FROM stdin;
ce0960ce-0262-4ef8-9088-acaa41133e98	a2d99064-6976-4ab9-aaab-7cf800a1c9a6	e0c76555-6cbe-449f-b74f-465643b4c6b1	2	30.00
f7a285e2-aebe-4120-87d0-54ec89d00966	42438a2a-8a65-4716-957f-6a05a3897653	e0c76555-6cbe-449f-b74f-465643b4c6b1	2	30.00
21ffe7ad-2640-492a-bd8d-8b30089504f5	7ff8fd64-9593-4489-bdb8-42c6384283ab	fdcc8a6a-1d42-4828-ac0d-d549f944cab2	1	15.00
5921a202-a2eb-45d0-ad72-01714f9eedeb	7ff8fd64-9593-4489-bdb8-42c6384283ab	e0c76555-6cbe-449f-b74f-465643b4c6b1	2	30.00
8ab6323a-e76c-41d5-b296-e0836ea7470b	79e23c85-664a-4879-a21a-be63e17b473c	ce240e31-7f7d-46e5-91c9-59c49a920e38	1	22.00
acde37dd-7c17-45f6-928c-239e4f14300d	79e23c85-664a-4879-a21a-be63e17b473c	e0f8b438-e0bf-4a9d-9342-3af228e10b2d	1	68.00
504e9375-1908-4782-a43d-aa77a7dfcd08	13d61e57-f0cc-4520-bb8e-afa1dca54fc3	181c2ae0-936f-4ab1-80cd-d17ca3cc3ee2	1	95.00
b98273c4-0194-4114-8f3b-e1dc2f4d5c7a	13d61e57-f0cc-4520-bb8e-afa1dca54fc3	fdcc8a6a-1d42-4828-ac0d-d549f944cab2	1	15.00
\.


--
-- Data for Name: Patient; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Patient" (id, "userId", age, gender, address, "bloodGroup", "createdAt") FROM stdin;
f58a2812-93b2-4d56-a104-a459e7560ad9	93a5f878-4958-4398-9177-aa98a65cb58c	\N	\N	\N	\N	2026-12-05 09:32:10.684
73ddff4e-bbc1-449a-80d8-1c7fe676a9dc	64cb98b9-338f-42f0-aa7b-3f599e4ad4e0	24	Female	Sector 14, Gurgaon	B+	2026-12-07 06:07:49.549
0c74d408-9c5c-424b-b09b-de090f0ecf4d	ed77dfef-b14e-4f05-80e8-45841d1121a1	29	Male	Civil Lines, Jaipur	O+	2026-12-07 06:07:49.808
8910dddd-ec83-4cf7-bcd4-3ea2a24835dd	e438c3d8-a1ac-4d71-9925-046c0985956f	22	Female	Model Town, Delhi	A+	2026-12-07 06:07:50.064
f863749b-65f4-46ee-a7c2-5b64a0b6228e	061ca278-64bf-4222-ba21-7ade206cf0d7	35	Male	Satellite, Ahmedabad	AB+	2026-12-07 06:07:50.318
1b61edf8-1cab-4d56-a6a2-20f3d3445456	4a231918-ff11-47fd-a45a-7d9fb5fd5784	27	Female	Vaishali Nagar, Jaipur	O-	2026-12-07 06:07:50.573
01bff5a0-14d3-44c3-b6f0-4e9ba62fb3b7	497b1df8-650c-47f5-8c48-0fcca71f79b7	41	Male	Indirapuram, Ghaziabad	B-	2026-12-07 06:07:50.828
7deb58ff-cd5b-4abc-bf6f-a93323881d1b	8c95ecb1-4403-4653-967c-c9428c2cc982	31	Female	Madhapur, Hyderabad	A-	2026-12-07 06:07:51.083
e748fc7e-722f-4c4d-9d9e-d89ad3f23dc7	b6d00536-6e05-480a-a9de-e8cdf2b9eeff	26	Male	Vijay Nagar, Indore	O+	2026-12-07 06:07:51.34
82adfbf5-f8cc-454d-86cd-b37f871b6d47	0d35dcaf-9f4d-4743-a874-b23a50483857	38	Female	Anna Nagar, Chennai	AB-	2026-12-07 06:07:51.595
\.


--
-- Data for Name: Prescription; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Prescription" (id, "appointmentId", "doctorId", "patientId", diagnosis, notes, "createdAt") FROM stdin;
d5929552-0341-4401-905a-c86cf4ea30b5	e136e7d1-b90a-41a0-8273-bd8592d57b92	64617c35-07a0-4f39-a39a-3e3959705862	93a5f878-4958-4398-9177-aa98a65cb58c	Mild hypertension	Monitor blood pressure regularly and follow a low-sodium diet.	2026-12-05 11:07:27.666
bcbc45f6-2629-4381-b70a-0671731230c1	00871967-bf8c-43b1-9cf3-eaf254c04a75	64617c35-07a0-4f39-a39a-3e3959705862	93a5f878-4958-4398-9177-aa98a65cb58c	Viral Fever	\N	2026-12-06 07:53:29.462
f1e90a6c-bae0-4572-b02f-a270093d96db	e4737861-eab8-4ffa-b28f-54c849031061	64617c35-07a0-4f39-a39a-3e3959705862	64cb98b9-338f-42f0-aa7b-3f599e4ad4e0	Mild hypertension	Monitor blood pressure and reduce sodium intake.	2026-12-07 06:07:51.793
865713e0-aa0e-4b59-8c63-a7d8c25dbd8c	beaa6f8f-e939-43b3-a734-059e57419038	29c46119-ca45-4a34-8773-23473f452165	ed77dfef-b14e-4f05-80e8-45841d1121a1	Seasonal allergic dermatitis	Avoid known allergens and maintain skin hydration.	2026-12-07 06:07:51.804
2bb0b6e9-19ef-405e-ab07-cc3879136786	769de17d-2b8f-4813-93a8-33d88039a63d	e6e208f3-1a34-4cb1-90e0-ce5bf34fd18d	e438c3d8-a1ac-4d71-9925-046c0985956f	Viral fever	Maintain hydration and monitor symptoms.	2026-12-07 06:07:51.808
2ecbe1cf-62f9-4aae-be36-9aa69bd7e870	934fb918-8331-4e7b-a0d5-b2b37872b8d0	3784563b-a415-4950-80d2-1b6053054f18	061ca278-64bf-4222-ba21-7ade206cf0d7	Knee joint inflammation	Rest the joint and avoid strenuous activity.	2026-12-07 06:07:51.813
59bcbd09-0c16-4e18-8752-37a75723cbd5	12ac6765-a1c3-455a-8aa0-c1faa7385bdb	c207c5b6-9a43-4101-904e-feb2f99a7b01	4a231918-ff11-47fd-a45a-7d9fb5fd5784	Acidity and indigestion	Avoid late meals and spicy foods.	2026-12-07 06:07:51.817
2edb2b07-9230-4de9-8273-6edc075f1e7b	9b795561-d522-490a-8103-5967ed7345b5	5370fa1b-0719-4aa5-9709-fc3e89b7cd21	497b1df8-650c-47f5-8c48-0fcca71f79b7	Migraine	Maintain regular sleep and hydration.	2026-12-07 06:07:51.825
\.


--
-- Data for Name: PrescriptionItem; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."PrescriptionItem" (id, "prescriptionId", "medicineName", dosage, frequency, duration, instructions) FROM stdin;
7b3a37be-5b1e-4d68-b76d-3b67f0462f7d	d5929552-0341-4401-905a-c86cf4ea30b5	Amlodipine	5 mg	Once daily	30 days	Take after breakfast
2c50021c-0ed2-49fc-9de2-f81f1feca305	d5929552-0341-4401-905a-c86cf4ea30b5	Vitamin D3	1000 IU	Once daily	30 days	Take with food
98852663-a651-4d10-bcae-997833bb7072	bcbc45f6-2629-4381-b70a-0671731230c1	Paracetamol 500mg	1 tablet	Twice Daily	5	After meals
1b10c779-705f-4689-bf39-e872c7ae6082	f1e90a6c-bae0-4572-b02f-a270093d96db	Amlodipine 5mg	5 mg	Once daily	30 days	\N
808e37dd-63e8-43ec-90f3-c0c495777d9c	f1e90a6c-bae0-4572-b02f-a270093d96db	Vitamin D	As directed	Once weekly	4 weeks	\N
1c26043e-0606-4c92-b340-9bb14d9276a2	865713e0-aa0e-4b59-8c63-a7d8c25dbd8c	Cetirizine 10mg	10 mg	Once daily	5 days	\N
af35bb58-46ab-44f1-a1e8-4ab5ffde6542	865713e0-aa0e-4b59-8c63-a7d8c25dbd8c	Vitamin C 500mg	500 mg	Once daily	10 days	\N
49dc0651-c9c8-4e54-948f-3a057c216311	2bb0b6e9-19ef-405e-ab07-cc3879136786	Paracetamol 500mg	500 mg	As needed	3 days	\N
a39465cb-d91a-4fbb-b8d0-3870ef5d30b0	2bb0b6e9-19ef-405e-ab07-cc3879136786	ORS Sachet	1 sachet	As directed	2 days	\N
da8f1920-ef5a-4541-902e-695699ec6186	2ecbe1cf-62f9-4aae-be36-9aa69bd7e870	Ibuprofen 400mg	400 mg	After meals	5 days	\N
c3370fbb-268a-4f4e-9d7d-05e267dd0a0e	2ecbe1cf-62f9-4aae-be36-9aa69bd7e870	Diclofenac Gel 30g	Apply locally	Twice daily	7 days	\N
fa4167a6-fe94-4cff-9ac6-15ad3b1288c6	59bcbd09-0c16-4e18-8752-37a75723cbd5	Omeprazole 20mg	20 mg	Before breakfast	14 days	\N
fcd309ba-354a-47db-b8b3-f9d629c46790	59bcbd09-0c16-4e18-8752-37a75723cbd5	ORS Sachet	1 sachet	As directed	2 days	\N
abd30d93-02c0-4e75-a614-491e16095f58	2edb2b07-9230-4de9-8273-6edc075f1e7b	Paracetamol 500mg	500 mg	As needed	3 days	\N
16f07dd6-2c1d-4709-a144-2be098496449	2edb2b07-9230-4de9-8273-6edc075f1e7b	Vitamin B12	As directed	Once daily	30 days	\N
275ed82d-7498-4161-9b4d-f28312fc0d2e	bcbc45f6-2629-4381-b70a-0671731230c1	Vitamin C 500mg	500 mg	Once daily	5 days	Take after food
\.


--
-- Data for Name: Review; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Review" (id, "patientId", "doctorId", rating, comment, "createdAt") FROM stdin;
\.


--
-- Data for Name: User; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."User" (id, name, email, password, phone, role, "isActive", "createdAt", "updatedAt") FROM stdin;
93a5f878-4958-4398-9177-aa98a65cb58c	Priya Sharma	priya.test@medicare.in	$2b$12$E4505e8AuPKLElF5mSaRo.Q4Hr7/UcqH88G3y81e8K.i6CnDowpPy	9876543210	PATIENT	t	2026-12-05 09:32:10.684	2026-12-05 09:32:10.684
c0934e65-e429-4455-aa2e-c4bf48e6a87a	MediCare Admin	admin@medicare.in	$2b$12$AAlUZkO4fUWPPtGmmhR1/uuRqLAs18871RjdnogBivjG4texUYTGu	9876500001	ADMIN	t	2026-12-05 09:54:21.207	2026-12-07 06:07:47.229
2f5bef6a-c421-43a5-85e0-0d1e6c22e961	MediCare Pharmacy	pharma@medicare.in	$2b$12$7/oqfwl/AHPcHSr1wuxLN.a5szoZOHV0ax0za3zMHOzwDxOluGdYW	9876500004	PHARMACIST	t	2026-12-05 17:41:36.171	2026-12-07 06:07:47.659
b02be276-aae3-4e19-b4bd-3625a65fbb64	Dr. Arjun Rao	dr.rao@medicare.in	$2b$12$iiJFbn/8syrKI9fc2cePtO1uC9VEzs3pjDtQ1K/IClegunHOyyfTK	9876500002	DOCTOR	t	2026-12-05 10:05:38.359	2026-12-07 06:07:47.918
4097af8c-63e4-4bfd-bf26-09c82924074e	Dr. Himanshu Jhanwar	himanshu.jhanwar@medicare.in	$2b$12$VvAwLKcTjItSHHjzK5RO/.LpVqC.Cpcrvq1mnfQf8ihTdHgX/yjDi	9001012345	DOCTOR	t	2026-12-07 06:07:48.21	2026-12-07 06:07:48.21
bd9b1b53-9ba1-45a6-8fa9-d14ab0f5237f	Dr. Rohan Mehta	rohan.mehta@medicare.in	$2b$12$HeknZljlIzAh3YeLwZeD..vQCSkKf5mGgp4MpOq3YfbpXFTYmSg2a	9876500012	DOCTOR	t	2026-12-07 06:07:48.508	2026-12-07 06:07:48.508
12e289fa-cb20-4581-b41d-80e04501b84e	Dr. Ananya Verma	ananya.verma@medicare.in	$2b$12$z03rk7cBjd9ARBhBAvfahuqmAQoLQrwoaIsXh0z2RftNvb2bp3Fpm	9876500013	DOCTOR	t	2026-12-07 06:07:48.768	2026-12-07 06:07:48.768
656759b5-f729-4bcf-b307-622c87384014	Dr. Kabir Malhotra	kabir.malhotra@medicare.in	$2b$12$OMuEVJVRlOfxtNVfF2IEgOZdGQ/lmyiNBtDh3jPWFL/xJ0MAkv46a	9876500014	DOCTOR	t	2026-12-07 06:07:49.029	2026-12-07 06:07:49.029
7d6e735e-c444-4dfd-83e4-962dfaa54ba6	Dr. Isha Nair	isha.nair@medicare.in	$2b$12$L9J7JpNhbvVXCQZjYm.VvOoaX8wV9CitO7.XRcqEOYRAnYnnF11ai	9876500015	DOCTOR	t	2026-12-07 06:07:49.288	2026-12-07 06:07:49.288
64cb98b9-338f-42f0-aa7b-3f599e4ad4e0	Priya Sharma	priya@medicare.in	$2b$12$xJsn5KV9dRVNfSeB7PfKjuzGkeH.DBRRCr3aSDY4tJj6kT4A/V7ve	9876500003	PATIENT	t	2026-12-07 06:07:49.546	2026-12-07 06:07:49.546
ed77dfef-b14e-4f05-80e8-45841d1121a1	Aarav Gupta	aarav.gupta@medicare.in	$2b$12$DppFSjKUKuaCfsO3H/AacuyRFjfQi4mndM.3vIMwB76EYyjjbl15S	9876500021	PATIENT	t	2026-12-07 06:07:49.806	2026-12-07 06:07:49.806
e438c3d8-a1ac-4d71-9925-046c0985956f	Diya Singh	diya.singh@medicare.in	$2b$12$00lidecmN/PxwtP3pDB/7uCtv54xmf..AQrqvMqSi5OvyIW7RKkvy	9876500022	PATIENT	t	2026-12-07 06:07:50.062	2026-12-07 06:07:50.062
061ca278-64bf-4222-ba21-7ade206cf0d7	Vivaan Patel	vivaan.patel@medicare.in	$2b$12$YRGDlgjJHZPveDEMK4B2J.yA8SqG5zlhj6Hy6QA2nOzWd57raddrG	9876500023	PATIENT	t	2026-12-07 06:07:50.317	2026-12-07 06:07:50.317
4a231918-ff11-47fd-a45a-7d9fb5fd5784	Ananya Joshi	ananya.joshi@medicare.in	$2b$12$Rmbn.SlmoTbbBaYzvU/6HOkbFKk8bmZsIxzgWzLUmk5rGhQ9TST6O	9876500024	PATIENT	t	2026-12-07 06:07:50.571	2026-12-07 06:07:50.571
497b1df8-650c-47f5-8c48-0fcca71f79b7	Reyansh Kumar	reyansh.kumar@medicare.in	$2b$12$U18Z6o.bouV/0RHDENYJM.BjaUABNgp9zCor8LxaGgorsWcFCdxcy	9876500025	PATIENT	t	2026-12-07 06:07:50.826	2026-12-07 06:07:50.826
8c95ecb1-4403-4653-967c-c9428c2cc982	Saanvi Reddy	saanvi.reddy@medicare.in	$2b$12$ZWW38jWGc0slEGTU2sbRDuyBQFSFHI6LfmK1K9NdPyyxk8EF/AYTa	9876500026	PATIENT	t	2026-12-07 06:07:51.082	2026-12-07 06:07:51.082
b6d00536-6e05-480a-a9de-e8cdf2b9eeff	Aditya Jain	aditya.jain@medicare.in	$2b$12$nGXA/ZpzbEwLAZPwX9GnH.jqWEZlKj0AFPk3DxE46WFNR9BL8SAq2	9876500027	PATIENT	t	2026-12-07 06:07:51.338	2026-12-07 06:07:51.338
0d35dcaf-9f4d-4743-a874-b23a50483857	Kavya Iyer	kavya.iyer@medicare.in	$2b$12$Bm9m4.66WFyEVyMmYVfIPeZ0ZkVSbqsZDqQvsjuljkQJpCnd8vc9K	9876500028	PATIENT	t	2026-12-07 06:07:51.594	2026-12-07 06:07:51.594
\.


--
-- Data for Name: _prisma_migrations; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public._prisma_migrations (id, checksum, finished_at, migration_name, logs, rolled_back_at, started_at, applied_steps_count) FROM stdin;
4e44913b-914e-4d1d-89a2-635da4f3d408	86ea5aa1b3ff975410d82d0b42eb95b9596c712e3c7ae0a165642c73e61f9a24	2026-12-05 12:36:37.948951+05:30	20261205070637_init	\N	\N	2026-12-05 12:36:37.756369+05:30	1
\.


--
-- Name: Appointment Appointment_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Appointment"
    ADD CONSTRAINT "Appointment_pkey" PRIMARY KEY (id);


--
-- Name: Doctor Doctor_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Doctor"
    ADD CONSTRAINT "Doctor_pkey" PRIMARY KEY (id);


--
-- Name: LabBooking LabBooking_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."LabBooking"
    ADD CONSTRAINT "LabBooking_pkey" PRIMARY KEY (id);


--
-- Name: LabTest LabTest_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."LabTest"
    ADD CONSTRAINT "LabTest_pkey" PRIMARY KEY (id);


--
-- Name: Medicine Medicine_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Medicine"
    ADD CONSTRAINT "Medicine_pkey" PRIMARY KEY (id);


--
-- Name: OrderItem OrderItem_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."OrderItem"
    ADD CONSTRAINT "OrderItem_pkey" PRIMARY KEY (id);


--
-- Name: Order Order_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Order"
    ADD CONSTRAINT "Order_pkey" PRIMARY KEY (id);


--
-- Name: Patient Patient_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Patient"
    ADD CONSTRAINT "Patient_pkey" PRIMARY KEY (id);


--
-- Name: PrescriptionItem PrescriptionItem_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."PrescriptionItem"
    ADD CONSTRAINT "PrescriptionItem_pkey" PRIMARY KEY (id);


--
-- Name: Prescription Prescription_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Prescription"
    ADD CONSTRAINT "Prescription_pkey" PRIMARY KEY (id);


--
-- Name: Review Review_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Review"
    ADD CONSTRAINT "Review_pkey" PRIMARY KEY (id);


--
-- Name: User User_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."User"
    ADD CONSTRAINT "User_pkey" PRIMARY KEY (id);


--
-- Name: _prisma_migrations _prisma_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public._prisma_migrations
    ADD CONSTRAINT _prisma_migrations_pkey PRIMARY KEY (id);


--
-- Name: Appointment_doctorId_date_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Appointment_doctorId_date_idx" ON public."Appointment" USING btree ("doctorId", date);


--
-- Name: Appointment_patientId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Appointment_patientId_idx" ON public."Appointment" USING btree ("patientId");


--
-- Name: Doctor_userId_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "Doctor_userId_key" ON public."Doctor" USING btree ("userId");


--
-- Name: LabBooking_patientId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "LabBooking_patientId_idx" ON public."LabBooking" USING btree ("patientId");


--
-- Name: Medicine_name_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Medicine_name_idx" ON public."Medicine" USING btree (name);


--
-- Name: Order_patientId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Order_patientId_idx" ON public."Order" USING btree ("patientId");


--
-- Name: Patient_userId_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "Patient_userId_key" ON public."Patient" USING btree ("userId");


--
-- Name: Prescription_appointmentId_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "Prescription_appointmentId_key" ON public."Prescription" USING btree ("appointmentId");


--
-- Name: Review_patientId_doctorId_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "Review_patientId_doctorId_key" ON public."Review" USING btree ("patientId", "doctorId");


--
-- Name: User_email_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "User_email_key" ON public."User" USING btree (email);


--
-- Name: User_phone_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "User_phone_key" ON public."User" USING btree (phone);


--
-- Name: unique_active_doctor_appointment_slot; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX unique_active_doctor_appointment_slot ON public."Appointment" USING btree ("doctorId", date, "startTime") WHERE (status <> 'CANCELLED'::public."AppointmentStatus");


--
-- Name: Appointment Appointment_doctorId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Appointment"
    ADD CONSTRAINT "Appointment_doctorId_fkey" FOREIGN KEY ("doctorId") REFERENCES public."Doctor"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Appointment Appointment_patientId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Appointment"
    ADD CONSTRAINT "Appointment_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Doctor Doctor_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Doctor"
    ADD CONSTRAINT "Doctor_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: LabBooking LabBooking_doctorId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."LabBooking"
    ADD CONSTRAINT "LabBooking_doctorId_fkey" FOREIGN KEY ("doctorId") REFERENCES public."Doctor"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: LabBooking LabBooking_labTestId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."LabBooking"
    ADD CONSTRAINT "LabBooking_labTestId_fkey" FOREIGN KEY ("labTestId") REFERENCES public."LabTest"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: LabBooking LabBooking_patientId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."LabBooking"
    ADD CONSTRAINT "LabBooking_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: OrderItem OrderItem_medicineId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."OrderItem"
    ADD CONSTRAINT "OrderItem_medicineId_fkey" FOREIGN KEY ("medicineId") REFERENCES public."Medicine"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: OrderItem OrderItem_orderId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."OrderItem"
    ADD CONSTRAINT "OrderItem_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES public."Order"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Order Order_patientId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Order"
    ADD CONSTRAINT "Order_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Patient Patient_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Patient"
    ADD CONSTRAINT "Patient_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: PrescriptionItem PrescriptionItem_prescriptionId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."PrescriptionItem"
    ADD CONSTRAINT "PrescriptionItem_prescriptionId_fkey" FOREIGN KEY ("prescriptionId") REFERENCES public."Prescription"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Prescription Prescription_appointmentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Prescription"
    ADD CONSTRAINT "Prescription_appointmentId_fkey" FOREIGN KEY ("appointmentId") REFERENCES public."Appointment"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Prescription Prescription_doctorId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Prescription"
    ADD CONSTRAINT "Prescription_doctorId_fkey" FOREIGN KEY ("doctorId") REFERENCES public."Doctor"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Prescription Prescription_patientId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Prescription"
    ADD CONSTRAINT "Prescription_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Review Review_doctorId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Review"
    ADD CONSTRAINT "Review_doctorId_fkey" FOREIGN KEY ("doctorId") REFERENCES public."Doctor"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Review Review_patientId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Review"
    ADD CONSTRAINT "Review_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- PostgreSQL database dump complete
--

