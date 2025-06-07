import React, { useState } from "react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  MapPin,
  Users,
  AlertTriangle,
  ArrowRight,
  Check,
  Target,
  Star,
  TrendingUp,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";

const locationSchema = z.object({
  address: z
    .string()
    .min(5, { message: "Address must be at least 5 characters" }),
  city: z.string().min(2, { message: "City is required" }),
  state: z.string().min(2, { message: "State is required" }),
  zipCode: z.string().min(5, { message: "Valid ZIP code is required" }),
});

const familySchema = z.object({
  adults: z.string().min(1, { message: "Required" }),
  children: z.string().min(1, { message: "Required" }),
  pets: z.string().min(1, { message: "Required" }),
  specialNeeds: z.boolean().optional(),
});

type LocationFormValues = z.infer<typeof locationSchema>;
type FamilyFormValues = z.infer<typeof familySchema>;

interface SetupWizardProps {
  onComplete?: (data: {
    locationData: LocationFormValues | null;
    familyData: FamilyFormValues | null;
  }) => void;
}

const SetupWizard = ({ onComplete = () => {} }: SetupWizardProps) => {
  const [step, setStep] = useState(1);
  const [locationData, setLocationData] = useState<LocationFormValues | null>(
    null,
  );
  const [familyData, setFamilyData] = useState<FamilyFormValues | null>(null);
  const [isAssessing, setIsAssessing] = useState(false);
  const [assessmentComplete, setAssessmentComplete] = useState(false);
  const [disasterRisks, setDisasterRisks] = useState<any[]>([]);
  const [assessmentResults, setAssessmentResults] = useState<any>(null);
  const [selectedRisks, setSelectedRisks] = useState<Set<string>>(new Set());
  const [isLookingUpZip, setIsLookingUpZip] = useState(false);
  const [zipError, setZipError] = useState<string | null>(null);

  const locationForm = useForm<LocationFormValues>({
    resolver: zodResolver(locationSchema),
    defaultValues: {
      address: "",
      city: "",
      state: "",
      zipCode: "",
    },
  });

  const familyForm = useForm<FamilyFormValues>({
    resolver: zodResolver(familySchema),
    defaultValues: {
      adults: "1",
      children: "0",
      pets: "0",
      specialNeeds: false,
    },
  });

  const lookupZipCode = async (zipCode: string) => {
    if (zipCode.length !== 5) return;

    setIsLookingUpZip(true);
    setZipError(null);

    try {
      const response = await fetch(`https://api.zippopotam.us/us/${zipCode}`);
      if (response.ok) {
        const data = await response.json();
        const city = data.places[0]["place name"];
        const state = data.places[0]["state abbreviation"];

        locationForm.setValue("city", city);
        locationForm.setValue("state", state);
        setZipError(null);
      } else {
        setZipError("Invalid ZIP code");
      }
    } catch (error) {
      setZipError("Unable to lookup ZIP code");
    } finally {
      setIsLookingUpZip(false);
    }
  };

  const onLocationSubmit = (data: LocationFormValues) => {
    setLocationData(data);
    setStep(2);
  };

  const onFamilySubmit = (data: FamilyFormValues) => {
    setFamilyData(data);
    setStep(3);
    runRiskAssessment(data);
  };

  const runRiskAssessment = async (currentFamilyData?: FamilyFormValues) => {
    setIsAssessing(true);

    try {
      const familyDataToUse = currentFamilyData || familyData;
      if (locationData && familyDataToUse) {
        console.log("Running assessment with:", {
          locationData,
          familyDataToUse,
        });
        const assessment = await performRiskAssessment(
          locationData,
          familyDataToUse,
        );
        setDisasterRisks(assessment.risks);
        setAssessmentResults(assessment);
      } else {
        console.log("Missing data for assessment:", {
          locationData,
          familyDataToUse,
        });
      }
    } catch (error) {
      console.error("Error running risk assessment:", error);
    } finally {
      setIsAssessing(false);
      setAssessmentComplete(true);
    }
  };

  const handleComplete = async () => {
    try {
      // Save assessment to Supabase
      const { data, error } = await supabase
        .from("user_assessments")
        .insert({
          location_data: locationData,
          family_data: familyData,
          selected_risks: Array.from(selectedRisks),
          assessment_results: assessmentResults,
        })
        .select()
        .single();

      if (error) {
        console.error("Error saving assessment:", error);
      } else {
        console.log("Assessment saved successfully:", data);
      }
    } catch (error) {
      console.error("Error saving to database:", error);
    }

    // Call the onComplete callback with the collected data
    onComplete({
      locationData,
      familyData,
      assessmentResults,
      disasterRisks,
      selectedRisks: Array.from(selectedRisks),
    });
  };

  const toggleRiskSelection = (riskType: string) => {
    const newSelected = new Set(selectedRisks);
    if (newSelected.has(riskType)) {
      newSelected.delete(riskType);
    } else {
      newSelected.add(riskType);
    }
    setSelectedRisks(newSelected);
  };

  const getRiskColor = (likelihood: number, impact: number) => {
    const riskScore = (likelihood * impact) / 100;
    if (riskScore >= 60) return "bg-red-500";
    if (riskScore >= 35) return "bg-yellow-500";
    return "bg-green-500";
  };

  const getRiskPosition = (likelihood: number, impact: number) => {
    // Ensure values are within bounds and add small padding to keep points inside matrix
    const clampedLikelihood = Math.max(2, Math.min(98, likelihood));
    const clampedImpact = Math.max(2, Math.min(98, impact));

    return {
      left: `${clampedLikelihood}%`,
      bottom: `${clampedImpact}%`,
    };
  };

  const getTopRecommendedRisks = () => {
    if (!disasterRisks.length) return [];

    // Calculate risk score and sort by priority, then by risk score
    const risksWithScore = disasterRisks.map((risk) => ({
      ...risk,
      riskScore: (risk.likelihood * risk.impact) / 100,
    }));

    // Sort by priority first (lower is better), then by risk score (higher is worse)
    const sortedRisks = risksWithScore.sort((a, b) => {
      if (a.priority !== b.priority) {
        return a.priority - b.priority;
      }
      return b.riskScore - a.riskScore;
    });

    // Return top 3-4 risks
    return sortedRisks.slice(0, Math.min(4, sortedRisks.length));
  };

  const isTopRecommendedRisk = (riskType: string) => {
    const topRisks = getTopRecommendedRisks();
    return topRisks.some((risk) => risk.type === riskType);
  };

  const getProgressValue = () => {
    if (step === 1) return 33;
    if (step === 2) return 66;
    return 100;
  };

  // Assessment logic based on location and family data using Supabase
  const performRiskAssessment = async (
    locationData: LocationFormValues,
    familyData: FamilyFormValues,
  ) => {
    const risks = [];
    // Convert state abbreviation to full state name in lowercase
    const stateMap: { [key: string]: string } = {
      AL: "alabama",
      AK: "alaska",
      AZ: "arizona",
      AR: "arkansas",
      CA: "california",
      CO: "colorado",
      CT: "connecticut",
      DE: "delaware",
      FL: "florida",
      GA: "georgia",
      HI: "hawaii",
      ID: "idaho",
      IL: "illinois",
      IN: "indiana",
      IA: "iowa",
      KS: "kansas",
      KY: "kentucky",
      LA: "louisiana",
      ME: "maine",
      MD: "maryland",
      MA: "massachusetts",
      MI: "michigan",
      MN: "minnesota",
      MS: "mississippi",
      MO: "missouri",
      MT: "montana",
      NE: "nebraska",
      NV: "nevada",
      NH: "new hampshire",
      NJ: "new jersey",
      NM: "new mexico",
      NY: "new york",
      NC: "north carolina",
      ND: "north dakota",
      OH: "ohio",
      OK: "oklahoma",
      OR: "oregon",
      PA: "pennsylvania",
      RI: "rhode island",
      SC: "south carolina",
      SD: "south dakota",
      TN: "tennessee",
      TX: "texas",
      UT: "utah",
      VT: "vermont",
      VA: "virginia",
      WA: "washington",
      WV: "west virginia",
      WI: "wisconsin",
      WY: "wyoming",
    };

    const stateAbbr = locationData.state.toUpperCase();
    const stateName = stateMap[stateAbbr] || locationData.state.toLowerCase();

    console.log(
      "Looking up risks for state:",
      stateName,
      "from abbreviation:",
      stateAbbr,
    );

    const totalPeople =
      parseInt(familyData.adults) + parseInt(familyData.children);
    const hasPets = parseInt(familyData.pets) > 0;
    const hasSpecialNeeds = familyData.specialNeeds;

    // Fetch geographic risks from Supabase
    const { data: geographicRisks, error: geoError } = await supabase
      .from("geographic_risks")
      .select("*")
      .eq("state", stateName);

    console.log("Geographic risks query result:", {
      geographicRisks,
      geoError,
    });

    if (geoError) {
      console.error("Error fetching geographic risks:", geoError);
    }

    // Add geographic risks
    if (geographicRisks && geographicRisks.length > 0) {
      console.log("Adding geographic risks:", geographicRisks.length);
      geographicRisks.forEach((risk) => {
        risks.push({
          type: risk.risk_type,
          risk: risk.risk_level,
          priority: risk.priority,
          likelihood: risk.likelihood,
          impact: risk.impact,
          description: risk.description,
        });
      });
    } else {
      console.log("No geographic risks found, using fallback");
      // Fallback to default risks if no state-specific data
      const { data: defaultRisks } = await supabase
        .from("universal_risks")
        .select("*")
        .in("risk_type", ["Power Outage", "Severe Weather"]);

      if (defaultRisks) {
        defaultRisks.forEach((risk) => {
          risks.push({
            type: risk.risk_type,
            risk: risk.risk_level,
            priority: risk.base_priority,
            likelihood: risk.base_likelihood,
            impact: risk.base_impact,
            description: risk.description,
          });
        });
      }
    }

    // Fetch universal risks from Supabase
    const { data: universalRisks, error: uniError } = await supabase
      .from("universal_risks")
      .select("*");

    console.log("Universal risks query result:", { universalRisks, uniError });

    if (uniError) {
      console.error("Error fetching universal risks:", uniError);
    }

    // Add universal risks with family-based modifications
    if (universalRisks) {
      console.log("Adding universal risks:", universalRisks.length);
      universalRisks.forEach((risk) => {
        let adjustedPriority = risk.base_priority;
        let adjustedLikelihood = risk.base_likelihood;
        let adjustedImpact = risk.base_impact;
        let adjustedRiskLevel = risk.risk_level;

        // Apply modifiers based on family situation
        if (risk.special_needs_modifier && hasSpecialNeeds) {
          adjustedPriority = Math.max(1, adjustedPriority - 1);
          adjustedLikelihood = Math.min(100, adjustedLikelihood + 20);
          adjustedImpact = Math.min(100, adjustedImpact + 20);
          adjustedRiskLevel = "High";
        }

        if (risk.pets_modifier && hasPets) {
          risks.push({
            type: risk.risk_type,
            risk: adjustedRiskLevel,
            priority: adjustedPriority,
            likelihood: adjustedLikelihood,
            impact: adjustedImpact,
            description: risk.description,
          });
        } else if (!risk.pets_modifier) {
          // Apply family size modifier
          if (risk.family_size_modifier && totalPeople > 4) {
            adjustedPriority = Math.max(1, adjustedPriority - 1);
          }

          risks.push({
            type: risk.risk_type,
            risk: adjustedRiskLevel,
            priority: adjustedPriority,
            likelihood: adjustedLikelihood,
            impact: adjustedImpact,
            description: risk.description,
          });
        }
      });
    }

    // Sort by priority but keep all risks for matrix display
    const sortedRisks = risks.sort((a, b) => a.priority - b.priority);

    console.log("Final assessment results:", {
      totalRisks: sortedRisks.length,
      risks: sortedRisks.map((r) => ({
        type: r.type,
        priority: r.priority,
        likelihood: r.likelihood,
        impact: r.impact,
      })),
      totalPeople,
      hasPets,
      hasSpecialNeeds,
    });

    return {
      risks: sortedRisks,
      totalPeople,
      hasPets,
      hasSpecialNeeds,
      recommendedSupplyDays: Math.max(14, totalPeople * 2), // Minimum 14 days, more for larger families
      priorityFocus: sortedRisks[0]?.type || "General Preparedness",
    };
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-6 bg-background">
      <Card className="w-full shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-center">
            Setup Your Preparedness Profile
          </CardTitle>
          <CardDescription className="text-center">
            Let's customize your preparedness plan based on your location and
            family needs
          </CardDescription>
          <Progress value={getProgressValue()} className="mt-4" />
          <div className="flex justify-between text-sm mt-2">
            <span className={step >= 1 ? "font-medium" : ""}>Location</span>
            <span className={step >= 2 ? "font-medium" : ""}>Family</span>
            <span className={step >= 3 ? "font-medium" : ""}>Assessment</span>
          </div>
        </CardHeader>

        <CardContent>
          {step === 1 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="flex items-center mb-6">
                <MapPin className="mr-2 h-5 w-5 text-primary" />
                <h3 className="text-lg font-medium">Your Location</h3>
              </div>

              <Form {...locationForm}>
                <form
                  onSubmit={locationForm.handleSubmit(onLocationSubmit)}
                  className="space-y-4"
                >
                  <FormField
                    control={locationForm.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Street Address</FormLabel>
                        <FormControl>
                          <Input placeholder="123 Main St" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={locationForm.control}
                    name="zipCode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>ZIP Code</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Input
                              placeholder="12345"
                              {...field}
                              onChange={(e) => {
                                field.onChange(e);
                                if (e.target.value.length === 5) {
                                  lookupZipCode(e.target.value);
                                }
                              }}
                            />
                            {isLookingUpZip && (
                              <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                              </div>
                            )}
                          </div>
                        </FormControl>
                        {zipError && (
                          <p className="text-sm text-red-500">{zipError}</p>
                        )}
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={locationForm.control}
                      name="city"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>City</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Auto-filled"
                              {...field}
                              readOnly
                              className="bg-gray-50"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={locationForm.control}
                      name="state"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>State</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Auto-filled"
                              {...field}
                              readOnly
                              className="bg-gray-50"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormDescription className="text-sm">
                    Enter your ZIP code and we'll automatically fill in your
                    city and state to identify region-specific threats.
                  </FormDescription>

                  <div className="pt-4">
                    <Button type="submit" className="w-full">
                      Continue <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                </form>
              </Form>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="flex items-center mb-6">
                <Users className="mr-2 h-5 w-5 text-primary" />
                <h3 className="text-lg font-medium">Your Family</h3>
              </div>

              <Form {...familyForm}>
                <form
                  onSubmit={familyForm.handleSubmit(onFamilySubmit)}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-3 gap-4">
                    <FormField
                      control={familyForm.control}
                      name="adults"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Adults</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {[...Array(10)].map((_, i) => (
                                <SelectItem key={i} value={String(i)}>
                                  {i}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={familyForm.control}
                      name="children"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Children</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {[...Array(10)].map((_, i) => (
                                <SelectItem key={i} value={String(i)}>
                                  {i}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={familyForm.control}
                      name="pets"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Pets</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {[...Array(10)].map((_, i) => (
                                <SelectItem key={i} value={String(i)}>
                                  {i}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={familyForm.control}
                    name="specialNeeds"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                        <FormControl>
                          <div className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              checked={field.value}
                              onChange={field.onChange}
                              className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                            />
                            <FormLabel className="font-normal">
                              Does anyone in your family have special medical
                              needs?
                            </FormLabel>
                          </div>
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormDescription className="text-sm">
                    Family information helps us customize supply recommendations
                    and survival calculations.
                  </FormDescription>

                  <div className="pt-4 flex justify-between">
                    <Button variant="outline" onClick={() => setStep(1)}>
                      Back
                    </Button>
                    <Button type="submit">
                      Continue <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                </form>
              </Form>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="flex items-center mb-6">
                <AlertTriangle className="mr-2 h-5 w-5 text-primary" />
                <h3 className="text-lg font-medium">Risk Assessment</h3>
              </div>

              {isAssessing ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                  <p>Analyzing location data and calculating risk factors...</p>
                  <p className="text-sm text-muted-foreground mt-2">
                    This may take a few moments
                  </p>
                </div>
              ) : assessmentComplete ? (
                <div>
                  <div className="bg-muted p-4 rounded-lg mb-6">
                    <div className="flex items-center mb-4">
                      <Target className="mr-2 h-5 w-5 text-primary" />
                      <h4 className="font-medium">Risk Assessment Matrix</h4>
                    </div>
                    <p className="text-sm mb-4">
                      Based on your location ({locationData?.city},{" "}
                      {locationData?.state}), select which risks to include in
                      your preparedness plan:
                    </p>

                    {/* Initial Recommendations */}
                    <div className="bg-gradient-to-r from-orange-50 to-red-50 border border-orange-200 rounded-lg p-4 mb-6">
                      <div className="flex items-center mb-3">
                        <Star className="mr-2 h-5 w-5 text-orange-600" />
                        <h4 className="font-semibold text-orange-800">
                          Initial Recommendations
                        </h4>
                      </div>
                      <p className="text-sm text-orange-700 mb-4">
                        Based on your location and family profile, here are the
                        top risks you should focus on first:
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {getTopRecommendedRisks().map((risk, index) => (
                          <div
                            key={index}
                            className="bg-white rounded-lg p-3 border border-orange-200 shadow-sm"
                          >
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-medium text-sm text-gray-800">
                                {risk.type}
                              </span>
                              <div className="flex items-center space-x-1">
                                <TrendingUp className="h-3 w-3 text-red-500" />
                                <span className="text-xs text-red-600 font-medium">
                                  Priority {risk.priority}
                                </span>
                              </div>
                            </div>
                            <div className="text-xs text-gray-600 mb-2">
                              {risk.likelihood}% likelihood • {risk.impact}%
                              impact
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div
                                className={`h-2 rounded-full ${getRiskColor(risk.likelihood, risk.impact)}`}
                                style={{ width: `${risk.riskScore}%` }}
                              ></div>
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                              Risk Score: {Math.round(risk.riskScore)}/100
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Risk Matrix */}
                    <div
                      className="relative bg-white border rounded-lg p-4 mb-6"
                      style={{ height: "400px" }}
                    >
                      {/* Axis Labels */}
                      <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 text-sm font-medium">
                        Likelihood (%)
                      </div>
                      <div className="absolute -left-12 top-1/2 transform -translate-y-1/2 -rotate-90 text-sm font-medium">
                        Impact (%)
                      </div>

                      {/* Grid Lines */}
                      <div className="absolute inset-0 grid grid-cols-5 grid-rows-5 opacity-20">
                        {[...Array(25)].map((_, i) => (
                          <div key={i} className="border border-gray-300"></div>
                        ))}
                      </div>

                      {/* Axis Numbers */}
                      <div className="absolute bottom-0 left-0 right-0 flex justify-between text-xs text-gray-500 px-2">
                        <span>0</span>
                        <span>25</span>
                        <span>50</span>
                        <span>75</span>
                        <span>100</span>
                      </div>
                      <div className="absolute left-0 top-0 bottom-0 flex flex-col-reverse justify-between text-xs text-gray-500 py-2">
                        <span>0</span>
                        <span>25</span>
                        <span>50</span>
                        <span>75</span>
                        <span>100</span>
                      </div>

                      {/* Risk Points */}
                      {disasterRisks.map((risk, index) => {
                        const position = getRiskPosition(
                          risk.likelihood,
                          risk.impact,
                        );
                        const isSelected = selectedRisks.has(risk.type);
                        const isTopRecommended = isTopRecommendedRisk(
                          risk.type,
                        );
                        return (
                          <div
                            key={index}
                            className={`absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-200 ${
                              isSelected ? "scale-125 z-10" : "hover:scale-110"
                            }`}
                            style={position}
                            onClick={() => toggleRiskSelection(risk.type)}
                          >
                            {/* Highlight circle for top recommended risks */}
                            {isTopRecommended && (
                              <div className="absolute -inset-3 rounded-full border-2 border-orange-400 border-dashed animate-pulse"></div>
                            )}
                            <div
                              className={`w-4 h-4 rounded-full ${getRiskColor(risk.likelihood, risk.impact)} ${
                                isSelected ? "ring-4 ring-blue-300" : ""
                              } ${isTopRecommended ? "ring-2 ring-orange-400" : ""}`}
                              title={`${risk.type}: ${risk.likelihood}% likelihood, ${risk.impact}% impact${isTopRecommended ? " (Recommended)" : ""}`}
                            ></div>
                            <div
                              className={`absolute top-5 left-1/2 transform -translate-x-1/2 text-xs whitespace-nowrap bg-white px-1 py-0.5 rounded shadow ${
                                isSelected
                                  ? "font-bold text-blue-700"
                                  : isTopRecommended
                                    ? "font-bold text-orange-700 border border-orange-300"
                                    : "text-gray-700"
                              }`}
                            >
                              {isTopRecommended && (
                                <Star className="inline h-3 w-3 mr-1 text-orange-500" />
                              )}
                              {risk.type}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Selected Risks List */}
                    <div className="space-y-3">
                      <h5 className="font-medium text-sm">
                        Selected Risks for Planning:
                      </h5>
                      {disasterRisks.map((risk, index) => {
                        const isSelected = selectedRisks.has(risk.type);
                        const isTopRecommended = isTopRecommendedRisk(
                          risk.type,
                        );
                        return (
                          <div
                            key={index}
                            className={`flex items-center justify-between p-2 rounded border ${
                              isSelected
                                ? "bg-blue-50 border-blue-200"
                                : isTopRecommended
                                  ? "bg-orange-50 border-orange-200"
                                  : "bg-gray-50 border-gray-200"
                            }`}
                          >
                            <div className="flex items-center space-x-3">
                              <Checkbox
                                checked={isSelected}
                                onCheckedChange={() =>
                                  toggleRiskSelection(risk.type)
                                }
                              />
                              <div>
                                <div className="flex items-center space-x-1">
                                  {isTopRecommended && (
                                    <Star className="h-3 w-3 text-orange-500" />
                                  )}
                                  <span
                                    className={`font-medium text-sm ${
                                      isTopRecommended ? "text-orange-800" : ""
                                    }`}
                                  >
                                    {risk.type}
                                  </span>
                                  {isTopRecommended && (
                                    <span className="text-xs bg-orange-100 text-orange-700 px-1 py-0.5 rounded">
                                      Recommended
                                    </span>
                                  )}
                                </div>
                                <div className="text-xs text-gray-500">
                                  {risk.likelihood}% likelihood, {risk.impact}%
                                  impact
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              <div
                                className={`w-3 h-3 rounded-full ${getRiskColor(risk.likelihood, risk.impact)}`}
                              ></div>
                              <span className="text-xs text-gray-500">
                                Priority {risk.priority}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="bg-muted p-4 rounded-lg">
                    <h4 className="font-medium mb-2">Assessment Summary</h4>
                    <p className="text-sm mb-4">
                      Your personalized preparedness plan:
                    </p>
                    <ul className="text-sm space-y-2">
                      <li>
                        • Family size: {familyData?.adults} adult(s),{" "}
                        {familyData?.children} child(ren)
                      </li>
                      <li>• Pets: {familyData?.pets}</li>
                      <li>
                        • Selected risks: {selectedRisks.size} of{" "}
                        {disasterRisks.length}
                      </li>
                      {assessmentResults && (
                        <>
                          <li>
                            • Recommended supply duration:{" "}
                            {assessmentResults.recommendedSupplyDays} days
                          </li>
                          <li>
                            • Primary focus area:{" "}
                            {assessmentResults.priorityFocus}
                          </li>
                        </>
                      )}
                      {familyData?.specialNeeds && (
                        <li>• Special medical needs consideration included</li>
                      )}
                    </ul>
                  </div>
                </div>
              ) : null}
            </motion.div>
          )}
        </CardContent>

        {step === 3 && assessmentComplete && (
          <CardFooter>
            <div className="w-full flex justify-between">
              <Button variant="outline" onClick={() => setStep(2)}>
                Back
              </Button>
              <Button onClick={handleComplete}>
                Complete Setup <Check className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </CardFooter>
        )}
      </Card>
    </div>
  );
};

export default SetupWizard;
