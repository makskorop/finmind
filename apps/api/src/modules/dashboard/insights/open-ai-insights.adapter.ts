import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import type {
  BehavioralInsightsAdapter,
  InsightContext,
} from './insights.adapter';
import { toDecimalString } from '@/common/utils/decimal.util';

@Injectable()
export class OpenAiInsightsAdapter implements BehavioralInsightsAdapter {
  private readonly openai: OpenAI;
  private readonly logger = new Logger(OpenAiInsightsAdapter.name);

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>('OPEN_AI_API_KEY');
    this.openai = new OpenAI({ apiKey });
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

      const response = await this.openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: `You are a supportive financial coach helping the user reduce financial anxiety and prevent impulse shopping.
Transform these dry financial metrics into a supportive, tailored behavioral psychology tip.
Keep it short (1-2 sentences), conversational, and do not use any formatting like bolding or bullet points.

Financial context:
${JSON.stringify(payload, null, 2)}`,
          },
        ],
        temperature: 0.7,
        max_tokens: 150,
      });

      return (
        response.choices[0]?.message?.content?.trim() ??
        'Stay mindful of your spending habits today.'
      );
    } catch (error) {
      this.logger.error('Failed to fetch insight from OpenAI', error);
      return 'Stay mindful of your spending habits today.';
    }
  }
}
