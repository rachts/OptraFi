'use client';

import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { generateInvestmentRecommendations, calculateMonthlyAllocations, type UserFinancialProfile } from '@/lib/aiEngine';

interface FinancialInputProps {
  onRecommendationsGenerated?: (profile: UserFinancialProfile) => void;
  initialProfile?: UserFinancialProfile;
}

export default function FinancialInput({
  onRecommendationsGenerated,
  initialProfile,
}: FinancialInputProps) {
  const [salary, setSalary] = useState<number>(initialProfile?.salary || 0);
  const [expenses, setExpenses] = useState<number>(initialProfile?.expenses || 0);
  const [riskLevel, setRiskLevel] = useState<'low' | 'medium' | 'high'>(
    initialProfile?.riskLevel || 'medium'
  );
  const [investmentGoal, setInvestmentGoal] = useState<'short_term' | 'long_term'>(
    initialProfile?.investmentGoal || 'long_term'
  );

  // Generate recommendations reactively
  const recommendations = useMemo(() => {
    const profile: UserFinancialProfile = { salary, expenses, riskLevel, investmentGoal };
    return generateInvestmentRecommendations(profile);
  }, [salary, expenses, riskLevel, investmentGoal]);

  const monthlyAllocations = useMemo(() => {
    return calculateMonthlyAllocations(recommendations);
  }, [recommendations]);

  const handleGenerateRecommendations = () => {
    const profile: UserFinancialProfile = { salary, expenses, riskLevel, investmentGoal };
    onRecommendationsGenerated?.(profile);
  };

  const riskColors = {
    low: 'text-green-600',
    medium: 'text-yellow-600',
    high: 'text-red-600',
  };

  return (
    <div className="space-y-6 w-full">
      {/* Input Form */}
      <Card>
        <CardHeader>
          <CardTitle>Financial Profile</CardTitle>
          <CardDescription>Enter your income, expenses, and risk preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="salary">Monthly Salary</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">₹</span>
                <Input
                  id="salary"
                  type="number"
                  placeholder="50000"
                  value={salary || ''}
                  onChange={(e) => setSalary(Number(e.target.value))}
                  className="pl-7"
                  min={0}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="expenses">Monthly Expenses</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">₹</span>
                <Input
                  id="expenses"
                  type="number"
                  placeholder="30000"
                  value={expenses || ''}
                  onChange={(e) => setExpenses(Number(e.target.value))}
                  className="pl-7"
                  min={0}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="risk">Risk Level</Label>
              <Select value={riskLevel} onValueChange={(value: any) => setRiskLevel(value)}>
                <SelectTrigger id="risk">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">🛡️ Low Risk - Conservative</SelectItem>
                  <SelectItem value="medium">⚖️ Medium Risk - Balanced</SelectItem>
                  <SelectItem value="high">🚀 High Risk - Aggressive</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="goal">Investment Goal</Label>
              <Select value={investmentGoal} onValueChange={(value: any) => setInvestmentGoal(value)}>
                <SelectTrigger id="goal">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="short_term">📅 Short Term (1-3 years)</SelectItem>
                  <SelectItem value="long_term">🎯 Long Term (5+ years)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button onClick={handleGenerateRecommendations} className="w-full md:w-auto">
            Generate AI Recommendations
          </Button>
        </CardContent>
      </Card>

      {/* Summary Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Monthly Breakdown</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="rounded-lg bg-primary/10 p-4 text-center">
              <div className="text-sm text-muted-foreground mb-1">Monthly Salary</div>
              <div className="text-xl font-bold">₹{salary.toLocaleString()}</div>
            </div>
            <div className="rounded-lg bg-destructive/10 p-4 text-center">
              <div className="text-sm text-muted-foreground mb-1">Monthly Expenses</div>
              <div className="text-xl font-bold">₹{expenses.toLocaleString()}</div>
            </div>
            <div className="rounded-lg bg-green-500/10 p-4 text-center">
              <div className="text-sm text-muted-foreground mb-1">Disposable Income</div>
              <div className="text-xl font-bold text-green-600">₹{recommendations.disposableIncome.toLocaleString()}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* AI Recommendation Section */}
      {recommendations.disposableIncome > 0 && (
        <>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">🤖 AI Investment Strategy</CardTitle>
              <CardDescription className={`mt-2 ${riskColors[riskLevel]}`}>
                {recommendations.riskSummary}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Monthly Plan */}
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-lg border border-blue-200 bg-blue-50 dark:bg-blue-950 p-4">
                  <div className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-1">Monthly SIP</div>
                  <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                    ₹{recommendations.monthlyPlan.sipAmount.toLocaleString()}
                  </div>
                  <div className="text-xs text-blue-700 dark:text-blue-300 mt-2">
                    Consistent monthly investment plan
                  </div>
                </div>
                <div className="rounded-lg border border-amber-200 bg-amber-50 dark:bg-amber-950 p-4">
                  <div className="text-sm font-medium text-amber-900 dark:text-amber-100 mb-1">Lump Sum</div>
                  <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                    ₹{recommendations.monthlyPlan.lumpSumAllocation.toLocaleString()}
                  </div>
                  <div className="text-xs text-amber-700 dark:text-amber-300 mt-2">
                    For one-time investments
                  </div>
                </div>
              </div>

              {/* Investment Suggestions */}
              <div className="space-y-3">
                <h4 className="font-semibold text-sm">Recommended Allocation:</h4>
                {recommendations.totalSuggestions.map((suggestion, idx) => {
                  const allocation = monthlyAllocations[suggestion.category] || 0;
                  return (
                    <div key={idx} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium">{suggestion.category}</span>
                        <span className="text-xs text-muted-foreground">₹{allocation.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="h-2 flex-1 rounded-full bg-secondary overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-blue-500 to-cyan-500"
                            style={{ width: `${suggestion.percentage}%` }}
                          />
                        </div>
                        <span className="text-sm font-semibold w-12 text-right">{suggestion.percentage}%</span>
                      </div>
                      <p className="text-xs text-muted-foreground">{suggestion.description}</p>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {recommendations.disposableIncome === 0 && (salary > 0 || expenses > 0) && (
        <Card className="border-amber-200 bg-amber-50 dark:bg-amber-950">
          <CardHeader>
            <CardTitle className="text-amber-900 dark:text-amber-100">⚠️ No Disposable Income</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-amber-800 dark:text-amber-200">
              Your monthly expenses are equal to or exceed your salary. Focus on building an emergency fund before investing.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
