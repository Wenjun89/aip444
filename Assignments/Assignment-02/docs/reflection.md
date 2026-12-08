# Assignment 2 Reflection

"""
AIP444 Assignment 2: Interview Coach
Author: Wenjun Wei
Student ID: 169010238
Program: Computer Programming and Analysis
Description: A multi-stage CLI interview preparation and mock-interview tool for Toronto front-end development and database analysis roles.
             It extracts job postings and resume profiles to build a probe map, conducts company research, runs an interactive
             live mock interview with follow-up probing, and generates structured evaluations and HTML reports.
"""

## 1. Design
In my code, I control the overall pipeline, file reading and saving, input checking, and hard limits, while the models and agents handle text extraction, search choices, follow-up questions, and interview answers. Follow-ups and stage changes are chosen by the interviewer based on my answers and stage goals, while my code caps how many follow-ups or turns can happen so it does not get stuck or run too long. To keep context from growing out of control, I enforce turn and follow-up limits and pass short summaries and structured data instead of dumping full raw files into every step.

## 2. Evaluation and Safety
The extraction spot-check showed that the main job details came through clearly, though printed job pages sometimes included extra menu or layout text that needed checking. Overall, the grading matched my own judgment well: answers with clear project details and real results scored higher, while short or vague answers got lower marks. Quote checking helped catch claims that were not an exact match to what I said, and in the manipulation test, the system ignored trick instructions in my reply and kept following its normal interview and grading rules.

## 3. Models and Costs
For extraction, profile analysis, company research, interviewing, and grading, I picked models based on a balance of cost, speed, and good instruction following, using faster or lighter models where speed and low cost mattered most and stronger models where deeper reasoning was needed. My total OpenRouter spend was about $0.30 (estimated), and each interview including grading cost about $0.05 (estimated). Any other API costs, such as search or extra tools, were separate and estimated at $0.00 (estimated).

## 4. Coding-Agent Process
Gemini helped build Phase 3. I started with basic instructions for target job research and the live interview flow, then made several rounds of changes, ran tests, and fixed issues by hand. It got the basic structure, tool flow, and file outputs right, while I fixed path/command details, edge cases, and exact behavior to match my setup. I also checked steps, debugged issues, and refined wording with AI help, while rejecting or changing suggestions that did not fit my files or real experience.

## 5. Practice
Between my interview sessions, I gave clearer, more specific answers with real project steps and results instead of short or general replies. From the second session, I learned that answering with concrete examples right away leads to better follow-up questions and a much clearer final review.