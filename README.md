# Benzodiazepine Tapering Calculator

A comprehensive web application designed to help individuals safely plan and track their benzodiazepine tapering schedules. This tool provides personalized tapering recommendations based on current medication, dosage, and preferred reduction rates.

## Features

### 🤖 **AI Virtual Support Friend**
- OpenAI-powered chatbot with comprehensive Ashton Manual knowledge and memory
- **Conversation Memory**: Remembers your name, previous discussions, concerns, and emotional state
- **Personalized Support**: Greets you by name and references past conversations
- **Friend-like Personality**: Warm, empathetic, and encouraging companion
- **Assumes Professional Oversight**: Provides direct, informative support assuming healthcare collaboration
- **Smart Context Awareness**: Access to your calculated taper schedule and progress
- **Comprehensive Knowledge**: Ashton Manual protocols, benzodiazepine pharmacology, withdrawal phases
- **Emotional Intelligence**: Recognizes and responds to your emotional state
- **Quick Actions**: Specialized buttons for schedule explanation, symptom support, sharing feelings
- **Memory Management**: Option to start fresh or maintain conversation history
- **Emergency Resources**: Always available when needed

### 🧮 **Advanced Calculator**
- Support for all major benzodiazepines (Valium, Xanax, Ativan, Klonopin, etc.)
- Multiple tapering methods:
  - Percentage-based reduction
  - Fixed amount reduction
  - Symptom-guided reduction
- Flexible reduction rates:
  - Conservative (5% every 2 weeks)
  - Moderate (10% every 1-2 weeks)
  - Aggressive (10% weekly)
  - Custom reduction schedules

### 📊 **Visual Analytics**
- Interactive tapering schedule chart using Chart.js
- Detailed weekly breakdown table
- Progress tracking and milestone markers
- Export capabilities (CSV, Print)

### 📚 **Educational Resources**
- Comprehensive information about benzodiazepine withdrawal
- Common withdrawal symptoms and management strategies
- **AI-Generated Educational Videos** explaining benzodiazepine mechanisms
- Ashton Manual protocols and tapering guidelines
- Links to support organizations and medical resources

### 🔒 **Safety First**
- Prominent medical disclaimer
- Conservative default settings
- Warnings for aggressive tapering
- Encouragement to consult healthcare providers

## Getting Started

### Prerequisites
- Modern web browser (Chrome, Firefox, Safari, Edge)
- No installation required - runs entirely in the browser

### Usage

1. **Select Your Medication**
   - Choose from the dropdown list of common benzodiazepines
   - Or select "Other" and specify your medication

2. **Enter Your Current Information**
   - Current daily dose in milligrams
   - Target dose (usually 0 for complete discontinuation)
   - Preferred start date

3. **Choose Tapering Method**
   - **Percentage-based**: Reduces by a percentage of current dose
   - **Fixed amount**: Reduces by a fixed amount each interval
   - **Symptom-guided**: Adaptive reduction based on symptoms

4. **Select Reduction Rate**
   - Conservative: 5% reduction every 2 weeks (safest)
   - Moderate: 10% reduction every 1-2 weeks (balanced)
   - Aggressive: 10% reduction weekly (for short-term use only)
   - Custom: Define your own reduction percentage and interval

5. **Review Results**
   - View the interactive chart showing your tapering progress
   - Examine the detailed weekly schedule
   - Export or print your plan for reference

## Important Medical Disclaimer

⚠️ **This application is for educational purposes only and is not a substitute for professional medical advice.**

Benzodiazepine withdrawal can be dangerous and should only be attempted under the supervision of a qualified healthcare provider. Individual circumstances vary, and this calculator provides general estimates only.

**Always consult with your doctor or psychiatrist before making changes to your medication regimen.** They can provide personalized guidance based on your medical history, current condition, and individual risk factors.

## Supported Benzodiazepines

The calculator includes conversion factors for:
- Diazepam (Valium)
- Lorazepam (Ativan)
- Alprazolam (Xanax)
- Clonazepam (Klonopin)
- Temazepam (Restoril)
- Oxazepam (Serax)
- Chlordiazepoxide (Librium)
- Flurazepam (Dalmane)
- Triazolam (Halcion)

## Tapering Guidelines

### General Principles
- **Gradual Reduction**: Never stop benzodiazepines abruptly
- **Monitor Symptoms**: Track withdrawal symptoms daily
- **Adjust as Needed**: Be prepared to slow down if symptoms become severe
- **Support System**: Inform your healthcare provider and have a support network

### Recommended Reduction Rates (Based on Ashton Manual)
- **Short-term use (< 4 weeks)**: Can often taper more quickly
- **Medium-term use (1-6 months)**: 5-10% reduction every 1-2 weeks
- **Long-term use (> 6 months)**: 5% reduction every 2-4 weeks
- **Very long-term use (> 2 years)**: Extremely gradual reduction required
- **Short-acting to long-acting switch**: Consider switching Xanax/Ativan/Klonopin to diazepam before tapering

### Common Withdrawal Symptoms
- Anxiety and panic attacks
- Insomnia and sleep disturbances
- Tremors and muscle tension
- Sweating and heart palpitations
- Cognitive difficulties
- Depression and mood changes
- Seizures (rare, but serious)

## Support Resources

### Medical Organizations
- American Society of Addiction Medicine (ASAM)
- American Psychiatric Association (APA)
- National Alliance on Mental Illness (NAMI)

### Support Communities
- Benzodiazepine Information Coalition
- Benzo Buddies
- Reddit r/benzodiazepines community

### Educational Materials
- **The Ashton Manual**: Complete guide to benzodiazepine withdrawal by Professor Heather Ashton
- **Integrated Ashton Content**: Core principles and detailed tapering schedules directly on our site
- FDA Benzodiazepine Safety Information
- NCBI Benzodiazepine Pharmacology Resources

## The Ashton Manual

The **Ashton Manual** is widely regarded as the most authoritative and comprehensive resource on benzodiazepine withdrawal and tapering protocols. Written by Professor Heather Ashton, a British physician with extensive research experience in benzodiazepine withdrawal, this manual provides:

### Key Features
- **Detailed Withdrawal Schedules**: Step-by-step protocols for tapering from various benzodiazepines
- **Equivalency Tables**: Accurate conversion factors between different benzodiazepines
- **Symptom Management**: Comprehensive guidance on withdrawal symptoms and their management
- **Evidence-Based Approach**: Based on clinical research and patient outcomes

### Available Formats
- **Online Version**: Free access at [benzo.org.uk/manual/](https://www.benzo.org.uk/manual/)
- **Printed Copy**: Available for purchase from the website
- **Multiple Languages**: Available in French, German, Spanish, Italian, and others

### Key Principles from the Ashton Manual
1. **Gradual Tapering**: Never stop abruptly; reduce by 5-10% every 1-2 weeks
2. **Diazepam Substitution**: Switch short-acting benzodiazepines to diazepam before tapering
3. **Symptom Monitoring**: Track withdrawal symptoms and adjust taper rate accordingly
4. **Individualized Approach**: Adapt protocols based on personal circumstances

### Accessing the Manual
- Main Manual: https://www.benzo.org.uk/manual/
- Withdrawal Schedules: https://www.benzo.org.uk/manual/bzsched.htm
- Benzodiazepine Equivalency Table: https://www.benzo.org.uk/manual/bzcha01.htm#24

## Technical Details

### Technologies Used
- **HTML5**: Semantic markup and structure
- **CSS3**: Responsive design with modern styling
- **JavaScript (ES6+)**: Calculator logic and interactivity
- **Chart.js**: Data visualization and charting
- **OpenAI API**: AI-powered virtual support assistant

### Browser Compatibility
- Chrome 70+
- Firefox 65+
- Safari 12+
- Edge 79+

### File Structure
```
/
├── index.html          # Main application file
├── styles.css          # Application styling
├── script.js           # Calculator logic and interactions
└── README.md          # This documentation
```

## Contributing

This application is provided as-is for educational purposes. If you have suggestions for improvements or additional features, please consider:

1. Consulting with medical professionals for accuracy
2. Testing with real user scenarios
3. Ensuring accessibility compliance
4. Adding additional language support

## License

This project is provided for educational and informational purposes. Please respect medical privacy and always consult healthcare professionals for medical decisions.

## Version History

- **v1.0**: Initial release with core calculator functionality
  - Support for major benzodiazepines
  - Multiple tapering methods
  - Interactive charts and export features
  - Educational content and resources

---

**Remember**: This tool is designed to empower users with information, but professional medical guidance is essential for safe benzodiazepine tapering.
