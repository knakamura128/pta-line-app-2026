import { NextResponse } from "next/server";
import { ensureSeedData } from "@/lib/bootstrap";
import { prisma } from "@/lib/prisma";
import { getSurveyStatusLabel, isSurveyClosed } from "@/lib/survey-status";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  await ensureSeedData();
  const { searchParams } = new URL(request.url);
  const scope = searchParams.get("scope");

  const surveys = await prisma.survey.findMany({
    where: {
      status: "PUBLISHED"
    },
    orderBy: {
      createdAt: "desc"
    },
    include: {
      _count: {
        select: {
          applications: true
        }
      }
    }
  });

  const visibleSurveys = surveys.filter((survey) =>
    scope === "closed" ? isSurveyClosed(survey.closeAt) : !isSurveyClosed(survey.closeAt)
  );
  // Aggregate answers only; the public board never exposes applicant identities.
  const answerCounts = await prisma.application.groupBy({
    by: ["surveyId", "selectionAnswers"],
    where: { surveyId: { in: visibleSurveys.filter((survey) => survey.selectionOptions.length > 0).map((survey) => survey.id) } },
    _count: { _all: true }
  });

  return NextResponse.json(
    visibleSurveys
      .map((survey) => ({
        id: survey.id,
        slug: survey.slug,
        title: survey.title,
        committee: survey.committee,
        description: survey.description,
        workDetails: survey.workDetails,
        selectionTitle: survey.selectionTitle,
        selectionType: survey.selectionType,
        selectionOptions: survey.selectionOptions,
        selectionChoices: survey.selectionOptions.map((label, index) => ({
          label,
          capacity: survey.selectionOptionLimits[index] ?? 0,
          currentCount: answerCounts.reduce((count, row) =>
            row.surveyId === survey.id && row.selectionAnswers.includes(label) ? count + row._count._all : count, 0)
        })),
        useDateRange: survey.useDateRange,
        eventStartDate: survey.eventStartDate,
        eventEndDate: survey.eventEndDate,
        eventStartTime: survey.eventStartTime,
        eventEndTime: survey.eventEndTime,
        startsAt: survey.startsAt,
        endsAt: survey.endsAt,
        closeAt: survey.closeAt,
        capacity: survey.capacity,
        currentApplications: survey._count.applications,
        isClosed: isSurveyClosed(survey.closeAt),
        status: getSurveyStatusLabel({
          closeAt: survey.closeAt,
          currentApplications: survey._count.applications,
          capacity: survey.capacity
        })
      })),
    { headers: { "Cache-Control": "no-store" } }
  );
}
