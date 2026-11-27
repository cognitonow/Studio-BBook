
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Sprout } from "lucide-react";
import Image from "next/image";

export default function AboutPage() {
  return (
    <div className="container mx-auto max-w-4xl space-y-8 px-4 py-8">
      <h1 className="text-4xl font-extrabold tracking-tight text-center">
        About Beauty Book
      </h1>
      <p className="text-xl text-muted-foreground text-center">
        Your one-stop destination for finding and booking beauty services.
      </p>

      <div className="grid md:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Sprout className="mr-2 h-6 w-6 text-primary" />
              Our Mission
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p>
              Our mission is to empower beauty professionals and make it easier
              for clients to discover and book their services. We believe that
              everyone deserves to feel beautiful, and we&apos;re here to make that
              happen.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Our Vision</CardTitle>
          </CardHeader>
          <CardContent>
            <p>
              We envision a world where finding and booking beauty services is
              as easy as ordering a taxi. We want to create a seamless
              experience for both clients and professionals, and to become the
              leading platform for the beauty industry.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Meet the Team</CardTitle>
          <CardDescription>
            The people behind Beauty Book
          </CardDescription>
        </CardHeader>
        <CardContent className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
          <div className="text-center">
            <Image
              src="https://i.pravatar.cc/150?u=a042581f4e29026704d"
              alt="Team member"
              width={96}
              height={96}
              className="rounded-full mx-auto mb-2"
            />
            <h3 className="font-semibold">Jane Doe</h3>
            <p className="text-sm text-muted-foreground">CEO & Founder</p>
          </div>
          <div className="text-center">
            <Image
              src="https://i.pravatar.cc/150?u=a042581f4e29026704e"
              alt="Team member"
              width={96}
              height={96}
              className="rounded-full mx-auto mb-2"
            />
            <h3 className="font-semibold">John Smith</h3>
            <p className="text-sm text-muted-foreground">CTO</p>
          </div>
          <div className="text-center">
            <Image
              src="https://i.pravatar.cc/150?u=a042581f4e29026704f"
              alt="Team member"
              width={96}
              height={96}
              className="rounded-full mx-auto mb-2"
            />
            <h3 className="font-semibold">Peter Jones</h3>
            <p className="text-sm text-muted-foreground">Lead Designer</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
