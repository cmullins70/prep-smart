import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { CircleCheck, Clock, AlertTriangle, Trophy } from "lucide-react";

interface DisasterScenario {
  name: string;
  progress: number;
  priority: "high" | "medium" | "low";
}

interface PreparednessOverviewProps {
  score: number;
  survivalDays: number;
  scenarios: DisasterScenario[];
  nextGoal?: string;
  achievementLevel?: string;
}

const PreparednessOverview = ({
  score = 65,
  survivalDays = 14,
  scenarios = [
    { name: "Power Outage", progress: 80, priority: "high" },
    { name: "Severe Weather", progress: 60, priority: "high" },
    { name: "Economic Crisis", progress: 45, priority: "medium" },
    { name: "Medical Emergency", progress: 30, priority: "medium" },
  ],
  nextGoal = "Add 7 more days of water storage",
  achievementLevel = "Prepared Citizen",
}: PreparednessOverviewProps) => {
  // Calculate the circumference of the progress circle
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const dashoffset = circumference - (score / 100) * circumference;

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-800 border-red-300";
      case "medium":
        return "bg-yellow-100 text-yellow-800 border-yellow-300";
      case "low":
        return "bg-blue-100 text-blue-800 border-blue-300";
      default:
        return "bg-gray-100 text-gray-800 border-gray-300";
    }
  };

  return (
    <div className="w-full bg-white p-6 rounded-xl shadow-md">
      <div className="flex flex-col lg:flex-row gap-8 items-center">
        {/* Circular Progress Indicator */}
        <div className="relative flex flex-col items-center justify-center">
          <svg width="180" height="180" viewBox="0 0 180 180">
            <circle
              cx="90"
              cy="90"
              r={radius}
              fill="none"
              stroke="#e6e6e6"
              strokeWidth="12"
            />
            <circle
              cx="90"
              cy="90"
              r={radius}
              fill="none"
              stroke="#3b82f6"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashoffset}
              transform="rotate(-90 90 90)"
            />
          </svg>
          <div className="absolute flex flex-col items-center justify-center">
            <span className="text-4xl font-bold text-gray-800">{score}%</span>
            <span className="text-sm text-gray-500">Overall Readiness</span>
          </div>
          <div className="mt-4">
            <Badge className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 text-sm">
              <Trophy className="w-4 h-4 mr-1" />
              {achievementLevel}
            </Badge>
          </div>
        </div>

        {/* Survival Days */}
        <div className="flex flex-col items-center lg:items-start">
          <div className="flex items-center mb-2">
            <Clock className="w-5 h-5 text-blue-500 mr-2" />
            <h3 className="text-xl font-semibold text-gray-700">
              Survival Capability
            </h3>
          </div>
          <div className="text-4xl font-bold text-gray-800 mb-2">
            {survivalDays} Days
          </div>
          <div className="text-sm text-gray-500 mb-4">
            Estimated self-sufficiency period
          </div>

          <div className="flex items-center mb-2">
            <AlertTriangle className="w-5 h-5 text-amber-500 mr-2" />
            <h3 className="text-md font-semibold text-gray-700">Next Goal</h3>
          </div>
          <div className="flex items-center">
            <CircleCheck className="w-5 h-5 text-green-500 mr-2" />
            <span className="text-gray-700">{nextGoal}</span>
          </div>
        </div>

        {/* Disaster Scenarios Progress */}
        <div className="flex-grow w-full lg:w-auto">
          <h3 className="text-xl font-semibold text-gray-700 mb-4">
            Disaster Readiness
          </h3>
          <div className="space-y-4">
            {scenarios.map((scenario, index) => (
              <div key={index} className="space-y-1">
                <div className="flex justify-between items-center">
                  <div className="flex items-center">
                    <span className="text-sm font-medium text-gray-700">
                      {scenario.name}
                    </span>
                    <span
                      className={`ml-2 text-xs px-2 py-0.5 rounded-full ${getPriorityColor(scenario.priority)}`}
                    >
                      {scenario.priority}
                    </span>
                  </div>
                  <span className="text-sm font-medium text-gray-700">
                    {scenario.progress}%
                  </span>
                </div>
                <Progress value={scenario.progress} className="h-2" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PreparednessOverview;
