import { CTABand } from "@/components/sections/CTABand";
import { FeaturedEventCard } from "@/components/sections/FeaturedEventCard";
import { Card } from "@/components/ui/Card";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SectionWrapper } from "@/components/ui/SectionWrapper";
import type { EventCard } from "@/data/school";
import { schoolInfo } from "@/data/school";
import { splitEvents } from "@/lib/events";

export const metadata = {
  title: "Events",
  description:
    "Upcoming and past school events at Little Gems School Jabalpur — annual days, celebrations, parent meetings, and activity days.",
  alternates: { canonical: "https://www.littlegemsschool.in/events" },
};

// Re-generate hourly so the upcoming/past split stays current (Asia/Kolkata).
export const revalidate = 3600;

function SimpleEventCard({ event }: { event: EventCard }) {
  return (
    <Card className="p-6 sm:p-7">
      <p className="text-sm uppercase tracking-[0.22em] text-accent">{event.date}</p>
      <h3 className="mt-4 font-heading text-2xl font-semibold text-primary">
        {event.title}
      </h3>
      <p className="mt-3 text-sm font-semibold text-body-text">{event.audience}</p>
      <p className="mt-4 text-base leading-7 text-subtext">{event.summary}</p>
    </Card>
  );
}

export default function EventsPage() {
  const { upcoming, past } = splitEvents(schoolInfo.eventsPage.events);
  const featured = upcoming.find((event) => event.featured);
  const otherUpcoming = upcoming.filter((event) => event !== featured);

  const eventSchema =
    featured && featured.startDate
      ? {
          "@context": "https://schema.org",
          "@type": "Event",
          name: featured.title,
          startDate: featured.startDate,
          eventStatus: "https://schema.org/EventScheduled",
          eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
          description: featured.summary,
          ...(featured.venue
            ? {
                location: {
                  "@type": "Place",
                  name: featured.venue,
                  address: {
                    "@type": "PostalAddress",
                    addressLocality: "Jabalpur",
                    addressRegion: "Madhya Pradesh",
                    addressCountry: "IN",
                  },
                },
              }
            : {}),
          organizer: {
            "@type": "Organization",
            name: featured.organizer ?? schoolInfo.name,
            url: "https://www.littlegemsschool.in",
          },
          ...(featured.poster
            ? { image: [`https://www.littlegemsschool.in${featured.poster}`] }
            : {}),
        }
      : null;

  return (
    <main id="main-content">
      {eventSchema ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(eventSchema) }}
        />
      ) : null}

      <SectionWrapper className="bg-primary pt-16 text-white sm:pt-20">
        <SectionHeading
          eyebrow="Events"
          title="School events that bring learning, celebration, and community together."
          description="From orientations to festive activities, school events help children participate, express, and enjoy shared experiences."
          theme="dark"
        />
      </SectionWrapper>

      <SectionWrapper>
        <SectionHeading
          eyebrow="Upcoming Events"
          title="What families can look forward to"
          description="A preview of planned school moments across the year."
        />

        {upcoming.length > 0 ? (
          <div className="mt-12 space-y-8">
            {featured ? <FeaturedEventCard event={featured} /> : null}
            {otherUpcoming.length > 0 ? (
              <div className="grid gap-5 lg:grid-cols-3">
                {otherUpcoming.map((event) => (
                  <SimpleEventCard key={event.title} event={event} />
                ))}
              </div>
            ) : null}
          </div>
        ) : (
          <Card className="mt-12 p-8 text-center sm:p-10">
            <p className="font-heading text-xl font-semibold text-primary">
              No upcoming events right now
            </p>
            <p className="mt-3 text-base leading-7 text-subtext">
              Please check back soon — new school events and activities will be
              announced here. You can also contact the school to learn about the
              session calendar.
            </p>
          </Card>
        )}
      </SectionWrapper>

      {past.length > 0 ? (
        <SectionWrapper className="bg-light-bg">
          <SectionHeading
            eyebrow="Past Events"
            title="A look back at recent school moments"
            description="Events and activities our students have already enjoyed this year."
          />
          <div className="mt-12 grid gap-5 lg:grid-cols-3">
            {past.map((event) => (
              <SimpleEventCard key={event.title} event={event} />
            ))}
          </div>
        </SectionWrapper>
      ) : null}

      <SectionWrapper className={past.length > 0 ? undefined : "bg-light-bg"}>
        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <SectionHeading
              eyebrow="Notice Board"
              title="Important updates for parents"
              description="Short reminders and practical information from the school."
            />
            <div className="mt-8 grid gap-4">
              {schoolInfo.eventsPage.notices.map((notice) => (
                <Card key={notice} className="p-5">
                  <p className="text-base leading-7 text-body-text">{notice}</p>
                </Card>
              ))}
            </div>
          </div>

          <div>
            <SectionHeading
              eyebrow="Academic Calendar"
              title="Year-round school highlights"
              description="A simplified overview of key periods across the academic session."
            />
            <div className="mt-8 grid gap-4">
              {schoolInfo.eventsPage.calendar.map((item) => (
                <Card key={item.month} className="p-5">
                  <p className="font-heading text-xl font-semibold text-primary">
                    {item.month}
                  </p>
                  <p className="mt-3 text-base leading-7 text-subtext">
                    {item.highlight}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </SectionWrapper>

      <CTABand
        title="Stay connected with upcoming school activities."
        description="Contact the school team to learn more about the session calendar, celebrations, and admissions updates."
        href="/contact"
        buttonLabel="Contact School"
        phoneNumber={schoolInfo.phoneNumbers[1]}
      />
    </main>
  );
}
