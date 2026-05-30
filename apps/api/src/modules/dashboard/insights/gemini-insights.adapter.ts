import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI } from '@google/generative-ai';

import type {
  BehavioralInsightsAdapter,
  InsightContext,
} from './insights.adapter';
import { toDecimalString } from '@/common/utils/decimal.util';

@Injectable()
export class GeminiInsightsAdapter implements BehavioralInsightsAdapter {
  private readonly genAI: GoogleGenerativeAI;
  private readonly logger = new Logger(GeminiInsightsAdapter.name);

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY') ?? '';
    this.genAI = new GoogleGenerativeAI(apiKey);
  }

  async getTip(context: InsightContext): Promise<string> {
    try {
      const payload = {
        dailySafeToSpend: `${toDecimalString(context.budget.dailySafeToSpendLimit)} UAH (${context.dailyLimitHours.toFixed(1)} hours)`,
        rolling7DayVelocity: `${toDecimalString(context.budget.velocity7Day)} UAH/day (${context.velocity7DayHours.toFixed(1)} hours/day)`,
        projectedMonthEndBalance: `${toDecimalString(context.budget.projectedEndOfMonthBalance)} UAH`,
        willpowerWinsAllTime: `${context.willpowerTotalSavedMoney} UAH saved from ${context.willpowerCanceledCount} canceled items`,
        upcomingFixedExpenses: context.upcomingFixedExpenses,
      };

      const model = this.genAI.getGenerativeModel({ model: 'gemini-2.5-flash-lite' });

      const prompt = `You are a supportive financial coach helping the user reduce financial anxiety and prevent impulse shopping.
Transform these dry financial metrics into a supportive, tailored behavioral psychology tip.
Keep it short (1-2 sentences), conversational, and do not use any formatting like bolding or bullet points.

Financial context:
${JSON.stringify(payload, null, 2)}`;

      const result = await model.generateContent(prompt);
      const text = result.response.text().trim();

      return text || 'Stay mindful of your spending habits today.';
    } catch (error) {
      this.logger.error('Failed to fetch insight from Gemini', error);
      return 'Stay mindful of your spending habits today.';
    }
  }
}
