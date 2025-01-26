import Pulse from "@/components/pulse";
import ConnectSupabaseSteps from "@/components/tutorial/connect-supabase-steps";
import SignUpUserSteps from "@/components/tutorial/sign-up-user-steps";
import { hasEnvVars } from "@/utils/supabase/check-env-vars";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import FloatingFooter from "@/components/floating-footer";

export default async function Home() {
  return (
    <>
      {/* <Hero /> */}
      <main className="flex-1 flex flex-col gap-6 px-4">
        <FloatingFooter />
        <h2 className="font-medium text-xl mb-4">Next steps</h2>
        {/* {hasEnvVars ? <SignUpUserSteps /> : <ConnectSupabaseSteps />} */}
        {/* <Pulse /> */}
        <Card className="w-full max-w-md">
          <CardHeader className="flex flex-col justify-center items-center gap-4">
            <CardTitle className="flex flex-row w-full justify-center items-center text-2xl font-bold">Login/Sign up</CardTitle>
            {/* <Pulse /> */}
          </CardHeader>
          <CardContent className="flex justify-center gap-4">
            <Button variant="outline">Sign Up</Button>
            <Button>Login</Button>
          </CardContent>
          {/* <CardFooter className="flex justify-between">
          </CardFooter> */}
        </Card>
      </main>
    </>
  );
}
