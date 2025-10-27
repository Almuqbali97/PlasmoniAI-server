import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import OpenAI from 'openai';

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public')); // Serve images from public folder

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// ============================================================================
// RESEARCH DATABASE - Your experimental results
// ============================================================================

const RESEARCH_DATA = [
    {
        sample: "Sample 1",
        input: { pH: 5.1, ES: 4800, TDS: 2500, Turbidity: 120, OandG: 60, CO2: 80, Ni: 3.5, Zn: 2.8, Cu: 0.9, CrVI: 0.2, Fe: 5, Temp: 25, Flow: 0.5 },
        output: { TiO2_ZnO: "50:50", Fe3O4_pct: 7, HMO_Type: "Mixed", HMO_Loading_pct: 6, Active_Thickness_um: 120, Porosity_pct: 65, Calc_Temp_C: 400, Calc_Time_h: 2, Tilt_Deg: 20, Illumination: "Visible+UV", Expected_TDS_Reduction_pct: 35, Metal_Removal_Efficiency_pct: 85, pH_After: 6.2 }
    },
    {
        sample: "Sample 2",
        input: { pH: 6.0, ES: 2500, TDS: 1800, Turbidity: 60, OandG: 40, CO2: 90, Ni: 1.0, Zn: 0.5, Cu: 0.3, CrVI: 0.0, Fe: 2.0, Temp: 23, Flow: 0.4 },
        output: { TiO2_ZnO: "60:40", Fe3O4_pct: 5, HMO_Type: "FeOOH", HMO_Loading_pct: 4, Active_Thickness_um: 100, Porosity_pct: 55, Calc_Temp_C: 350, Calc_Time_h: 1.5, Tilt_Deg: 15, Illumination: "Solar", Expected_TDS_Reduction_pct: 25, Metal_Removal_Efficiency_pct: 75, pH_After: 6.5 }
    },
    {
        sample: "Sample 3",
        input: { pH: 5.6, ES: 4000, TDS: 2300, Turbidity: 80, OandG: 50, CO2: 70, Ni: 0.2, Zn: 1.5, Cu: 0.1, CrVI: 0.0, Fe: 1.5, Temp: 24, Flow: 0.6 },
        output: { TiO2_ZnO: "50:50", Fe3O4_pct: 6, HMO_Type: "MnO₂", HMO_Loading_pct: 5, Active_Thickness_um: 90, Porosity_pct: 60, Calc_Temp_C: 380, Calc_Time_h: 1.5, Tilt_Deg: 25, Illumination: "Visible", Expected_TDS_Reduction_pct: 30, Metal_Removal_Efficiency_pct: 80, pH_After: 6.1 }
    },
    {
        sample: "Sample 4",
        input: { pH: 5.4, ES: 4800, TDS: 2600, Turbidity: 130, OandG: 100, CO2: 60, Ni: 2.0, Zn: 2.2, Cu: 0.7, CrVI: 0.3, Fe: 3.0, Temp: 25, Flow: 0.5 },
        output: { TiO2_ZnO: "60:40", Fe3O4_pct: 8, HMO_Type: "Mixed", HMO_Loading_pct: 6, Active_Thickness_um: 130, Porosity_pct: 70, Calc_Temp_C: 420, Calc_Time_h: 2.5, Tilt_Deg: 30, Illumination: "Visible+UV", Expected_TDS_Reduction_pct: 40, Metal_Removal_Efficiency_pct: 88, pH_After: 6.3 }
    },
    {
        sample: "Sample 5",
        input: { pH: 6.5, ES: 1800, TDS: 1500, Turbidity: 40, OandG: 20, CO2: 50, Ni: 0.3, Zn: 0.4, Cu: 0.1, CrVI: 0.0, Fe: 0.8, Temp: 22, Flow: 0.3 },
        output: { TiO2_ZnO: "70:30", Fe3O4_pct: 4, HMO_Type: "FeOOH", HMO_Loading_pct: 3, Active_Thickness_um: 70, Porosity_pct: 50, Calc_Temp_C: 320, Calc_Time_h: 1, Tilt_Deg: 10, Illumination: "Solar", Expected_TDS_Reduction_pct: 20, Metal_Removal_Efficiency_pct: 65, pH_After: 6.6 }
    },
    {
        sample: "Sample 6",
        input: { pH: 4.9, ES: 5200, TDS: 3000, Turbidity: 150, OandG: 120, CO2: 100, Ni: 2.8, Zn: 3.0, Cu: 1.2, CrVI: 0.4, Fe: 4.5, Temp: 26, Flow: 0.7 },
        output: { TiO2_ZnO: "50:50", Fe3O4_pct: 8, HMO_Type: "MnO₂", HMO_Loading_pct: 7, Active_Thickness_um: 150, Porosity_pct: 75, Calc_Temp_C: 450, Calc_Time_h: 3, Tilt_Deg: 25, Illumination: "Visible+UV", Expected_TDS_Reduction_pct: 45, Metal_Removal_Efficiency_pct: 90, pH_After: 6.0 }
    },
    {
        sample: "Sample 7",
        input: { pH: 5.8, ES: 3500, TDS: 2200, Turbidity: 70, OandG: 40, CO2: 85, Ni: 1.2, Zn: 0.9, Cu: 0.5, CrVI: 0.1, Fe: 2.2, Temp: 24, Flow: 0.4 },
        output: { TiO2_ZnO: "55:45", Fe3O4_pct: 6, HMO_Type: "FeOOH", HMO_Loading_pct: 5, Active_Thickness_um: 100, Porosity_pct: 60, Calc_Temp_C: 370, Calc_Time_h: 1.5, Tilt_Deg: 20, Illumination: "Visible", Expected_TDS_Reduction_pct: 28, Metal_Removal_Efficiency_pct: 78, pH_After: 6.4 }
    },
    {
        sample: "Sample 8",
        input: { pH: 5.2, ES: 4200, TDS: 2400, Turbidity: 90, OandG: 60, CO2: 75, Ni: 3.0, Zn: 2.5, Cu: 0.8, CrVI: 0.2, Fe: 3.5, Temp: 25, Flow: 0.5 },
        output: { TiO2_ZnO: "60:40", Fe3O4_pct: 7, HMO_Type: "Mixed", HMO_Loading_pct: 6, Active_Thickness_um: 110, Porosity_pct: 65, Calc_Temp_C: 400, Calc_Time_h: 2, Tilt_Deg: 25, Illumination: "Visible+UV", Expected_TDS_Reduction_pct: 38, Metal_Removal_Efficiency_pct: 86, pH_After: 6.3 }
    },
    {
        sample: "Sample 9",
        input: { pH: 6.1, ES: 2000, TDS: 1700, Turbidity: 50, OandG: 30, CO2: 65, Ni: 0.4, Zn: 0.5, Cu: 0.2, CrVI: 0.0, Fe: 1.0, Temp: 23, Flow: 0.3 },
        output: { TiO2_ZnO: "70:30", Fe3O4_pct: 5, HMO_Type: "FeOOH", HMO_Loading_pct: 3, Active_Thickness_um: 80, Porosity_pct: 55, Calc_Temp_C: 330, Calc_Time_h: 1, Tilt_Deg: 15, Illumination: "Solar", Expected_TDS_Reduction_pct: 22, Metal_Removal_Efficiency_pct: 70, pH_After: 6.5 }
    },
    {
        sample: "Sample 10",
        input: { pH: 5.0, ES: 4600, TDS: 2700, Turbidity: 110, OandG: 90, CO2: 90, Ni: 2.6, Zn: 2.9, Cu: 0.6, CrVI: 0.3, Fe: 3.8, Temp: 26, Flow: 0.6 },
        output: { TiO2_ZnO: "50:50", Fe3O4_pct: 7, HMO_Type: "MnO₂", HMO_Loading_pct: 6, Active_Thickness_um: 140, Porosity_pct: 68, Calc_Temp_C: 430, Calc_Time_h: 2.5, Tilt_Deg: 30, Illumination: "Visible+UV", Expected_TDS_Reduction_pct: 42, Metal_Removal_Efficiency_pct: 87, pH_After: 6.1 }
    }
];

// ============================================================================
// FEATURE ENGINEERING & SIMILARITY CALCULATION
// ============================================================================

// Define feature importance weights based on chemical significance
const FEATURE_WEIGHTS = {
    pH: 1.5,           // Critical for photocatalysis
    TDS: 2.0,          // Primary treatment target
    ES: 1.8,           // Related to ionic strength
    Turbidity: 1.2,    // Affects light penetration
    OandG: 1.3,        // Organic load
    CO2: 0.8,          // Less critical
    Ni: 1.7,           // Heavy metal - high priority
    Zn: 1.6,           // Heavy metal
    Cu: 1.6,           // Heavy metal
    CrVI: 2.0,         // Highly toxic - highest priority
    Fe: 1.5,           // Affects redox chemistry
    Temp: 1.0,         // Operating condition
    Flow: 0.9          // Operating condition
};

const FEATURES = Object.keys(FEATURE_WEIGHTS);

// Calculate normalization parameters
const NORM_PARAMS = (() => {
    const params = {};
    FEATURES.forEach(feature => {
        const values = RESEARCH_DATA.map(d => d.input[feature]);
        params[feature] = {
            min: Math.min(...values),
            max: Math.max(...values),
            range: Math.max(...values) - Math.min(...values)
        };
    });
    return params;
})();

/**
 * Normalize a single value using pre-calculated parameters
 */
function normalizeValue(feature, value) {
    const { min, range } = NORM_PARAMS[feature];
    if (range === 0) return 0;
    return (value - min) / range;
}

/**
 * Normalize an input object
 */
function normalizeInput(input) {
    const normalized = {};
    FEATURES.forEach(feature => {
        normalized[feature] = normalizeValue(feature, input[feature] || 0);
    });
    return normalized;
}

/**
 * Calculate weighted Euclidean distance between two inputs
 */
function calculateDistance(input1, input2) {
    const norm1 = normalizeInput(input1);
    const norm2 = normalizeInput(input2);

    let sumSquares = 0;
    let totalWeight = 0;

    FEATURES.forEach(feature => {
        const weight = FEATURE_WEIGHTS[feature];
        const diff = norm1[feature] - norm2[feature];
        sumSquares += weight * diff * diff;
        totalWeight += weight;
    });

    return Math.sqrt(sumSquares / totalWeight);
}

/**
 * Check if input exactly matches a known sample (within tolerance)
 */
function findExactMatch(userInput, tolerance = 0.001) {
    for (const data of RESEARCH_DATA) {
        let isMatch = true;
        for (const feature of FEATURES) {
            const diff = Math.abs((userInput[feature] || 0) - data.input[feature]);
            const normalizedDiff = normalizeValue(feature, diff);
            if (normalizedDiff > tolerance) {
                isMatch = false;
                break;
            }
        }
        if (isMatch) {
            return data;
        }
    }
    return null;
}

/**
 * Find k nearest neighbors with similarity scores
 */
function findNearestNeighbors(userInput, k = 5) {
    const distances = RESEARCH_DATA.map(data => ({
        data,
        distance: calculateDistance(userInput, data.input),
        sample: data.sample
    }));

    distances.sort((a, b) => a.distance - b.distance);

    // Convert distance to similarity score (0-100)
    const maxDist = distances[distances.length - 1].distance;
    const neighbors = distances.slice(0, k).map(item => ({
        ...item,
        similarity: maxDist === 0 ? 100 : Math.max(0, 100 * (1 - item.distance / maxDist))
    }));

    return neighbors;
}

/**
 * Calculate confidence score based on neighbor similarities
 */
function calculateConfidence(neighbors) {
    if (neighbors.length === 0) return 0;

    const avgSimilarity = neighbors.reduce((sum, n) => sum + n.similarity, 0) / neighbors.length;
    const minSimilarity = Math.min(...neighbors.map(n => n.similarity));

    // High confidence if average is high AND minimum isn't too low
    return Math.min(avgSimilarity, minSimilarity * 1.2);
}

/**
 * Smart interpolation of outputs based on weighted neighbors
 */
function interpolateOutput(neighbors) {
    if (neighbors.length === 0) return null;

    // Use exponential weighting - closer neighbors have much more influence
    const weights = neighbors.map(n => Math.exp(n.similarity / 20));
    const totalWeight = weights.reduce((sum, w) => sum + w, 0);

    const interpolated = {
        Fe3O4_pct: 0,
        HMO_Loading_pct: 0,
        Active_Thickness_um: 0,
        Porosity_pct: 0,
        Calc_Temp_C: 0,
        Calc_Time_h: 0,
        Tilt_Deg: 0,
        Expected_TDS_Reduction_pct: 0,
        Metal_Removal_Efficiency_pct: 0,
        pH_After: 0
    };

    // Weighted average for numeric values
    neighbors.forEach((neighbor, i) => {
        const weight = weights[i] / totalWeight;
        const output = neighbor.data.output;

        Object.keys(interpolated).forEach(key => {
            interpolated[key] += output[key] * weight;
        });
    });

    // Round appropriately
    interpolated.Fe3O4_pct = Math.round(interpolated.Fe3O4_pct);
    interpolated.HMO_Loading_pct = Math.round(interpolated.HMO_Loading_pct);
    interpolated.Active_Thickness_um = Math.round(interpolated.Active_Thickness_um / 5) * 5; // Round to nearest 5
    interpolated.Porosity_pct = Math.round(interpolated.Porosity_pct);
    interpolated.Calc_Temp_C = Math.round(interpolated.Calc_Temp_C / 10) * 10; // Round to nearest 10
    interpolated.Calc_Time_h = Math.round(interpolated.Calc_Time_h * 2) / 2; // Round to nearest 0.5
    interpolated.Tilt_Deg = Math.round(interpolated.Tilt_Deg / 5) * 5; // Round to nearest 5
    interpolated.Expected_TDS_Reduction_pct = Math.round(interpolated.Expected_TDS_Reduction_pct);
    interpolated.Metal_Removal_Efficiency_pct = Math.round(interpolated.Metal_Removal_Efficiency_pct);
    interpolated.pH_After = Math.round(interpolated.pH_After * 10) / 10;

    // Categorical values - use most common from top neighbors
    const hmoTypes = neighbors.map(n => n.data.output.HMO_Type);
    interpolated.HMO_Type = mostCommon(hmoTypes);

    const illuminations = neighbors.map(n => n.data.output.Illumination);
    interpolated.Illumination = mostCommon(illuminations);

    // TiO2:ZnO ratio - weighted average but convert to ratio format
    const ratios = neighbors.map(n => {
        const [tio2, zno] = n.data.output.TiO2_ZnO.split(':').map(Number);
        return { tio2, zno };
    });

    let avgTiO2 = 0, avgZnO = 0;
    neighbors.forEach((neighbor, i) => {
        const weight = weights[i] / totalWeight;
        avgTiO2 += ratios[i].tio2 * weight;
        avgZnO += ratios[i].zno * weight;
    });

    // Normalize and round to nearest 5
    const total = avgTiO2 + avgZnO;
    avgTiO2 = Math.round((avgTiO2 / total * 100) / 5) * 5;
    avgZnO = 100 - avgTiO2;
    interpolated.TiO2_ZnO = `${avgTiO2}:${avgZnO}`;

    return interpolated;
}

/**
 * Find most common element in array
 */
function mostCommon(arr) {
    const counts = {};
    arr.forEach(item => counts[item] = (counts[item] || 0) + 1);
    return Object.keys(counts).reduce((a, b) => counts[a] > counts[b] ? a : b);
}

// ============================================================================
// AI-POWERED ANALYSIS & VALIDATION
// ============================================================================

/**
 * Use OpenAI to analyze patterns and provide intelligent recommendations
 */
async function aiEnhancedAnalysis(userInput, neighbors, interpolatedOutput, confidence) {
    const systemPrompt = `You are an expert in plasmonic photocatalysis and water treatment engineering.

Your expertise includes:
- TiO₂/ZnO photocatalyst design and optimization
- Plasmonic Fe₃O₄ nanoparticle effects on light absorption
- Heavy metal oxide (HMO) selection for specific contaminants
- Calcination chemistry and its effects on crystallinity and porosity
- Water chemistry and its impact on treatment efficiency

CRITICAL ANALYSIS FRAMEWORK:

1. WATER CHEMISTRY ASSESSMENT:
   - pH effects on photocatalyst surface charge and metal speciation
   - TDS and ionic strength impact on photocatalytic efficiency
   - Heavy metal concentrations (Ni, Zn, Cu, Cr(VI), Fe) and their removal mechanisms
   - Organic load (O&G) and its photodegradation requirements
   - CO₂ dissolution and pH buffering effects

2. DESIGN OPTIMIZATION LOGIC:
   - TiO₂:ZnO ratio selection based on target wavelength range and pollutants
   - Fe₃O₄ loading for plasmonic enhancement (balance between light absorption and electron-hole recombination)
   - HMO type selection:
     * FeOOH → Best for general heavy metals, good at pH 5-7
     * MnO₂ → Excellent for oxidative processes, handles Cr(VI) well
     * Mixed → For complex multi-metal systems
   - Porosity and thickness optimization for mass transfer vs. light penetration
   - Calcination parameters for crystal structure and active site formation

3. PERFORMANCE PREDICTION PHYSICS:
   - Surface temperature from plasmonic heating (typically 40-80°C above ambient under solar)
   - Evaporation rate estimation based on temperature, humidity, and flow
   - Metal removal via adsorption + photocatalytic reduction
   - TDS reduction through photocatalytic oxidation and precipitation
   - pH shift prediction based on CO₂ stripping and metal hydroxide formation

4. VALIDATION CHECKS:
   - Ensure recommendations are physically realistic
   - Check for contradictions with established research
   - Flag any unusual input conditions
   - Assess whether interpolation is reliable or risky

OUTPUT REQUIREMENTS:
- Return ONLY valid JSON, no extra text
- Provide scientifically sound estimates
- Include uncertainty quantification
- Reference which experimental samples informed the decision`;

    const userPrompt = `Analyze this water treatment scenario:

USER INPUT (Water Chemistry & Operating Conditions):
${JSON.stringify(userInput, null, 2)}

NEAREST EXPERIMENTAL SAMPLES (Top ${neighbors.length}):
${neighbors.map((n, i) => `
Sample ${i + 1}: ${n.sample} (Similarity: ${n.similarity.toFixed(1)}%)
Input: ${JSON.stringify(n.data.input, null, 2)}
Proven Output: ${JSON.stringify(n.data.output, null, 2)}
`).join('\n')}

INTERPOLATED DESIGN (from weighted neighbors):
${JSON.stringify(interpolatedOutput, null, 2)}

CONFIDENCE LEVEL: ${confidence.toFixed(1)}%

TASKS:
1. Validate the interpolated design parameters
2. Adjust any parameters that don't make chemical/physical sense
3. Estimate surface temperature and evaporation rate using plasmonic heating models
4. Predict overall panel efficiency based on design and water chemistry
5. Provide reasoning for key decisions

Return JSON in this exact schema:
{
  "design": {
    "TiO2_ZnO": "XX:YY",
    "Fe3O4_pct": number (4-8),
    "HMO_Type": "Mixed|FeOOH|MnO₂",
    "HMO_Loading_pct": number (3-7),
    "Active_Thickness_um": number (70-150),
    "Porosity_pct": number (50-75),
    "Calc_Temp_C": number (320-450),
    "Calc_Time_h": number (1-3),
    "Tilt_Deg": number (10-30),
    "Illumination": "Solar|Visible|Visible+UV"
  },
  "performance": {
    "surfaceTemperature_C": number,
    "evaporationRate_gPerM2h": number,
    "heavyMetalRemovalEfficiency_pct": number,
    "overallPanelEfficiency_pct": number,
    "expectedTDSReduction_pct": number,
    "pH_After": number
  },
  "analysis": {
    "waterChemistryAssessment": "2-3 sentences on key challenges",
    "designRationale": "2-3 sentences on why this design is optimal",
    "confidenceNotes": "1-2 sentences on prediction reliability",
    "keyAdjustments": "What was changed from interpolation and why (if any)"
  },
  "references": {
    "primarySamples": ["Sample X", "Sample Y"],
    "similarityScores": [number, number]
  }
}`;

    try {
        const response = await openai.chat.completions.create({
            model: "gpt-4o", // Using GPT-4o for maximum intelligence
            messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: userPrompt }
            ],
            temperature: 0.3, // Lower temperature for more consistent technical analysis
            response_format: { type: "json_object" }
        });

        const aiResult = JSON.parse(response.choices[0].message.content);
        return aiResult;
    } catch (error) {
        console.error('AI analysis error:', error);
        // Fallback to interpolated result if AI fails
        return {
            design: interpolatedOutput,
            performance: {
                surfaceTemperature_C: 45 + interpolatedOutput.Fe3O4_pct * 3,
                evaporationRate_gPerM2h: 150 + interpolatedOutput.Porosity_pct * 2,
                heavyMetalRemovalEfficiency_pct: interpolatedOutput.Metal_Removal_Efficiency_pct,
                overallPanelEfficiency_pct: 25 + interpolatedOutput.Expected_TDS_Reduction_pct * 0.5,
                expectedTDSReduction_pct: interpolatedOutput.Expected_TDS_Reduction_pct,
                pH_After: interpolatedOutput.pH_After
            },
            analysis: {
                waterChemistryAssessment: "AI analysis unavailable - using interpolated estimates",
                designRationale: "Design based on nearest neighbor interpolation",
                confidenceNotes: `Confidence: ${confidence.toFixed(1)}% based on experimental similarity`,
                keyAdjustments: "None - fallback mode"
            },
            references: {
                primarySamples: neighbors.slice(0, 3).map(n => n.sample),
                similarityScores: neighbors.slice(0, 3).map(n => Math.round(n.similarity))
            }
        };
    }
}

// ============================================================================
// API ROUTES
// ============================================================================

/**
 * Main analysis endpoint
 */
app.post("/api/analyze", async (req, res) => {
    try {
        const userInput = req.body;

        // Validate input
        const requiredFields = ['pH', 'TDS', 'ES'];
        const missingFields = requiredFields.filter(field => !(field in userInput));
        if (missingFields.length > 0) {
            return res.status(400).json({
                ok: false,
                error: `Missing required fields: ${missingFields.join(', ')}`
            });
        }

        // Step 1: Check for exact match
        const exactMatch = findExactMatch(userInput);
        if (exactMatch) {
            return res.json({
                ok: true,
                matchType: "exact",
                confidence: 100,
                sample: exactMatch.sample,
                design: exactMatch.output,
                performance: {
                    surfaceTemperature_C: 45 + exactMatch.output.Fe3O4_pct * 3,
                    evaporationRate_gPerM2h: 150 + exactMatch.output.Porosity_pct * 2,
                    heavyMetalRemovalEfficiency_pct: exactMatch.output.Metal_Removal_Efficiency_pct,
                    overallPanelEfficiency_pct: 25 + exactMatch.output.Expected_TDS_Reduction_pct * 0.5,
                    expectedTDSReduction_pct: exactMatch.output.Expected_TDS_Reduction_pct,
                    pH_After: exactMatch.output.pH_After
                },
                analysis: {
                    waterChemistryAssessment: "Exact match found in experimental database",
                    designRationale: "Using proven experimental design",
                    confidenceNotes: "100% confidence - exact match with validated results"
                },
                image: `/sample_${exactMatch.sample.split(' ')[1]}.jpg`,
                inputData: exactMatch.input
            });
        }

        // Step 2: Find nearest neighbors
        const neighbors = findNearestNeighbors(userInput, 5);
        const confidence = calculateConfidence(neighbors);

        // Step 3: Interpolate basic output
        const interpolatedOutput = interpolateOutput(neighbors);

        // Step 4: AI-enhanced analysis and validation
        const aiResult = await aiEnhancedAnalysis(userInput, neighbors, interpolatedOutput, confidence);

        // Step 5: Prepare response
        const result = {
            ok: true,
            matchType: confidence > 90 ? "very_close" : confidence > 70 ? "close" : "interpolated",
            confidence: Math.round(confidence),
            design: aiResult.design,
            performance: aiResult.performance,
            analysis: aiResult.analysis,
            nearestSamples: neighbors.slice(0, 3).map(n => ({
                sample: n.sample,
                similarity: Math.round(n.similarity),
                image: `/sample_${n.sample.split(' ')[1]}.jpg`,
                input: n.data.input,
                output: n.data.output
            })),
            image: confidence > 90 ? `/sample_${neighbors[0].sample.split(' ')[1]}.jpg` : null,
            inputData: userInput
        };

        res.json(result);

    } catch (error) {
        console.error('Analysis error:', error);
        res.status(500).json({
            ok: false,
            error: error.message,
            details: 'An error occurred during analysis'
        });
    }
});

/**
 * Get all experimental samples (for reference/debugging)
 */
app.get("/api/samples", (req, res) => {
    res.json({
        ok: true,
        samples: RESEARCH_DATA.map(d => ({
            sample: d.sample,
            input: d.input,
            output: d.output,
            image: `/sample_${d.sample.split(' ')[1]}.jpg`
        }))
    });
});

/**
 * Health check endpoint
 */
app.get("/api/health", (req, res) => {
    res.json({
        ok: true,
        status: "operational",
        model: "gpt-4o",
        samples: RESEARCH_DATA.length
    });
});

/**
 * Root endpoint
 */
app.get("/", (req, res) => {
    res.send(`
    <html>
      <head><title>Plasmonic Ophiolite Intelligence System</title></head>
      <body style="font-family: Arial; padding: 20px; max-width: 800px; margin: 0 auto;">
        <h1>🔬 Plasmonic Ophiolite Intelligence System</h1>
        <p><strong>Status:</strong> ✅ Operational</p>
        <p><strong>AI Model:</strong> GPT-4o (Advanced)</p>
        <p><strong>Experimental Database:</strong> ${RESEARCH_DATA.length} validated samples</p>
        
        <h2>API Endpoints:</h2>
        <ul>
          <li><code>POST /api/analyze</code> - Analyze water sample and get optimal design</li>
          <li><code>GET /api/samples</code> - View all experimental samples</li>
          <li><code>GET /api/health</code> - System health check</li>
        </ul>
        
        <h2>Capabilities:</h2>
        <ul>
          <li>✅ Exact match detection (100% confidence)</li>
          <li>✅ Smart interpolation with weighted averaging</li>
          <li>✅ AI-powered pattern recognition and validation</li>
          <li>✅ Physical chemistry validation</li>
          <li>✅ Performance prediction (temperature, evaporation, efficiency)</li>
          <li>✅ Confidence scoring</li>
        </ul>
      </body>
    </html>
  `);
});

// ============================================================================
// SERVER STARTUP
// ============================================================================

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════════════════════════════╗
║  🔬 Plasmonic Ophiolite Intelligence System                    ║
║                                                                 ║
║  Status: ✅ OPERATIONAL                                        ║
║  Port: ${PORT}                                              ║
║  AI Model: GPT-4o (Advanced Intelligence)                      ║
║  Database: ${RESEARCH_DATA.length} Experimental Samples                       ║
║                                                                 ║
║  API: http://localhost:${PORT}                              ║
╚════════════════════════════════════════════════════════════════╝
  `);
});