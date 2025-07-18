# 🎯 **NFT ISSUING SYSTEM - VISUAL WORKFLOW**

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           NFT CREDENTIAL ISSUING SYSTEM                     │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   🏢 COMPANY    │    │   👤 EMPLOYEE   │    │  🌐 BLOCKCHAIN  │
│   DASHBOARD     │    │   DASHBOARD     │    │   + IPFS        │
└─────────────────┘    └─────────────────┘    └─────────────────┘

STEP 1: COMPANY PREPARES CREDENTIAL DATA
┌─────────────────┐
│  Company opens  │──────────────────────────────────────┐
│ IssueExperience │                                      │
│     Modal       │                                      ▼
└─────────────────┘                            ┌─────────────────┐
         │                                     │  Metadata       │
         │ Fills form:                         │  uploaded       │
         │ • College Degree OR                 │  to IPFS        │
         │ • Work Experience                   │                 │
         │ • Employee wallet                   └─────────────────┘
         ▼
┌─────────────────┐
│ Gets instruction│
│ "Ask employee   │
│ 0x123...456 to │
│ request this    │
│ credential"     │
└─────────────────┘

STEP 2: EMPLOYEE REQUESTS CREDENTIAL
                    ┌─────────────────┐
                    │  Employee goes  │
                    │  to dashboard   │
                    └─────────────────┘
                             │
                             ▼
                    ┌─────────────────┐    ┌─────────────────┐
                    │ Search Companies│───▶│ Request stored  │
                    │ → Find Company  │    │ on blockchain   │
                    │ → Submit Request│    │                 │
                    └─────────────────┘    └─────────────────┘

STEP 3: COMPANY APPROVES & MINTS NFT
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│ Company sees    │───▶│ Company approves│───▶│  🎉 NFT MINTED  │
│ request in      │    │ with prepared   │    │  & sent to      │
│ "Pending        │    │ IPFS metadata   │    │  employee       │
│ Requests"       │    │                 │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘

STEP 4: EMPLOYEE RECEIVES NFT
                    ┌─────────────────┐
                    │ NFT appears in  │
                    │ employee        │
                    │ dashboard:      │
                    │                 │
                    │ 🎓 College      │
                    │   Degrees       │────▶ "My Credentials"
                    │   (Blue theme)  │
                    │                 │
                    │ 💼 Work         │
                    │   Experience    │────▶ "My Experiences" 
                    │   (Purple theme)│
                    └─────────────────┘

═══════════════════════════════════════════════════════════════════════════════

📊 EXAMPLE: COLLEGE DEGREE ISSUANCE

🏢 Tech University wants to issue CS degree to student 0x1234...5678

1. University fills IssueExperienceModal:
   ┌─────────────────────────────────────────┐
   │ Student Address: 0x1234...5678          │
   │ Type: College Degree                    │
   │ Degree: Bachelor of Science             │
   │ Major: Computer Science                 │
   │ Institution: Tech University            │
   │ Year: 2024                              │
   │ GPA: 3.8                                │
   │ Honors: Summa Cum Laude                 │
   └─────────────────────────────────────────┘
   ↓ (Metadata uploaded to IPFS)

2. Student requests credential:
   ┌─────────────────────────────────────────┐
   │ Company: Tech University                │
   │ Type: college_degree                    │
   │ Message: "Please issue my CS degree"    │
   └─────────────────────────────────────────┘
   ↓ (Request stored on blockchain)

3. University approves:
   ┌─────────────────────────────────────────┐
   │ ✅ APPROVE                              │
   │ Using prepared IPFS metadata            │
   └─────────────────────────────────────────┘
   ↓ (NFT minted & sent)

4. Student sees NFT:
   ┌─────────────────────────────────────────┐
   │ 🎓 MY CREDENTIALS TAB                   │
   │                                         │
   │ ┌─────────────────────────────────────┐ │
   │ │ 🎓 Bachelor of Science              │ │
   │ │    Computer Science                 │ │
   │ │ 📍 Tech University                  │ │
   │ │ 📅 Graduated 2024                   │ │
   │ │ ⭐ GPA: 3.8                         │ │
   │ │ 🏆 Summa Cum Laude                  │ │
   │ └─────────────────────────────────────┘ │
   └─────────────────────────────────────────┘

🎯 RESULT: Student has verified college degree NFT with beautiful display!
