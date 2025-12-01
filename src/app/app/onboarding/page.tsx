"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Industry } from "@prisma/client";

const industries = [
  { value: Industry.HVAC, label: "HVAC", description: "Heating, ventilation, and air conditioning" },
  { value: Industry.PLUMBING, label: "Plumbing", description: "Residential and commercial plumbing" },
  { value: Industry.ELECTRICAL, label: "Electrical", description: "Electrical services and repairs" },
  { value: Industry.GENERAL_CONTRACTOR, label: "General Contractor", description: "General contracting services" },
  { value: Industry.OTHER, label: "Other", description: "Other home services" },
];

const defaultServices = {
  [Industry.HVAC]: [
    { name: "AC Tune-Up", description: "Annual air conditioning maintenance", priceMin: 12900, priceMax: 19900, duration: 90 },
    { name: "AC Repair", description: "Air conditioning repair service", priceMin: 15000, priceMax: 50000, duration: 120 },
    { name: "Heating Repair", description: "Furnace and heating repair", priceMin: 15000, priceMax: 50000, duration: 120 },
    { name: "System Installation", description: "New HVAC system installation", priceMin: 500000, priceMax: 1500000, duration: 480 },
  ],
  [Industry.PLUMBING]: [
    { name: "Drain Cleaning", description: "Professional drain cleaning service", priceMin: 12500, priceMax: 25000, duration: 60 },
    { name: "Leak Repair", description: "Pipe and fixture leak repair", priceMin: 15000, priceMax: 35000, duration: 90 },
    { name: "Water Heater Repair", description: "Water heater troubleshooting and repair", priceMin: 15000, priceMax: 40000, duration: 120 },
    { name: "Water Heater Replacement", description: "New water heater installation", priceMin: 100000, priceMax: 250000, duration: 240 },
  ],
  [Industry.ELECTRICAL]: [
    { name: "Electrical Inspection", description: "Comprehensive electrical inspection", priceMin: 10000, priceMax: 20000, duration: 90 },
    { name: "Outlet/Switch Repair", description: "Repair or replace outlets and switches", priceMin: 8000, priceMax: 15000, duration: 60 },
    { name: "Panel Upgrade", description: "Electrical panel upgrade", priceMin: 150000, priceMax: 300000, duration: 240 },
  ],
  [Industry.GENERAL_CONTRACTOR]: [],
  [Industry.OTHER]: [],
};

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    industry: Industry.HVAC,
    phone: "",
    address: "",
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "America/New_York",
    workingHours: {
      monday: { start: "09:00", end: "17:00", enabled: true },
      tuesday: { start: "09:00", end: "17:00", enabled: true },
      wednesday: { start: "09:00", end: "17:00", enabled: true },
      thursday: { start: "09:00", end: "17:00", enabled: true },
      friday: { start: "09:00", end: "17:00", enabled: true },
      saturday: { start: "10:00", end: "14:00", enabled: false },
      sunday: { start: "10:00", end: "14:00", enabled: false },
    },
    services: defaultServices[Industry.HVAC],
  });

  const handleIndustryChange = (industry: Industry) => {
    setFormData({
      ...formData,
      industry,
      services: defaultServices[industry],
    });
  };

  const handleSubmit = async () => {
    setLoading(true);

    try {
      const response = await fetch("/api/app/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error("Failed to complete onboarding");
      }

      router.push("/app/dashboard");
      router.refresh();
    } catch (error) {
      console.error("Onboarding error:", error);
      alert("Failed to complete onboarding. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Let's set up your account</h1>
          <p className="text-gray-600 mt-2">Step {step} of 4</p>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8">
          {/* Progress bar */}
          <div className="mb-8">
            <div className="flex justify-between mb-2">
              {[1, 2, 3, 4].map((s) => (
                <div
                  key={s}
                  className={`w-1/4 h-2 rounded ${
                    s <= step ? "bg-primary-600" : "bg-gray-200"
                  } ${s !== 4 ? "mr-2" : ""}`}
                />
              ))}
            </div>
          </div>

          {/* Step 1: Industry */}
          {step === 1 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold">What type of business do you run?</h2>
              <div className="space-y-3">
                {industries.map((ind) => (
                  <button
                    key={ind.value}
                    onClick={() => handleIndustryChange(ind.value)}
                    className={`w-full text-left p-4 rounded-lg border-2 ${
                      formData.industry === ind.value
                        ? "border-primary-600 bg-primary-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <div className="font-semibold">{ind.label}</div>
                    <div className="text-sm text-gray-600">{ind.description}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: Business Details */}
          {step === 2 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold">Business information</h2>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Business phone number
                </label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="(555) 123-4567"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Business address
                </label>
                <input
                  type="text"
                  required
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="123 Main St, City, State 12345"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Time zone
                </label>
                <select
                  value={formData.timezone}
                  onChange={(e) => setFormData({ ...formData, timezone: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="America/New_York">Eastern Time</option>
                  <option value="America/Chicago">Central Time</option>
                  <option value="America/Denver">Mountain Time</option>
                  <option value="America/Los_Angeles">Pacific Time</option>
                </select>
              </div>
            </div>
          )}

          {/* Step 3: Working Hours */}
          {step === 3 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold">When are you open?</h2>
              <p className="text-gray-600">Set your typical working hours</p>
              <div className="space-y-3">
                {Object.entries(formData.workingHours).map(([day, hours]) => (
                  <div key={day} className="flex items-center gap-4">
                    <div className="w-28 capitalize font-medium">{day}</div>
                    <input
                      type="checkbox"
                      checked={hours.enabled}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          workingHours: {
                            ...formData.workingHours,
                            [day]: { ...hours, enabled: e.target.checked },
                          },
                        })
                      }
                      className="h-4 w-4"
                    />
                    {hours.enabled && (
                      <>
                        <input
                          type="time"
                          value={hours.start}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              workingHours: {
                                ...formData.workingHours,
                                [day]: { ...hours, start: e.target.value },
                              },
                            })
                          }
                          className="px-3 py-2 border border-gray-300 rounded-lg"
                        />
                        <span>to</span>
                        <input
                          type="time"
                          value={hours.end}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              workingHours: {
                                ...formData.workingHours,
                                [day]: { ...hours, end: e.target.value },
                              },
                            })
                          }
                          className="px-3 py-2 border border-gray-300 rounded-lg"
                        />
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 4: Services */}
          {step === 4 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold">Your services</h2>
              <p className="text-gray-600">
                We've pre-filled common services for your industry. You can edit these later.
              </p>
              <div className="space-y-3">
                {formData.services.map((service, index) => (
                  <div key={index} className="p-4 border border-gray-200 rounded-lg">
                    <div className="font-semibold">{service.name}</div>
                    <div className="text-sm text-gray-600">{service.description}</div>
                    <div className="text-sm text-gray-500 mt-1">
                      ${service.priceMin / 100} - ${service.priceMax / 100} • {service.duration} min
                    </div>
                  </div>
                ))}
                {formData.services.length === 0 && (
                  <p className="text-gray-500 text-center py-8">
                    No default services. You can add custom services later in settings.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Navigation buttons */}
          <div className="flex justify-between mt-8 pt-6 border-t">
            {step > 1 && (
              <button
                onClick={() => setStep(step - 1)}
                className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Back
              </button>
            )}
            {step < 4 ? (
              <button
                onClick={() => setStep(step + 1)}
                className="ml-auto px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
              >
                Continue
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="ml-auto px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
              >
                {loading ? "Setting up..." : "Complete setup"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
