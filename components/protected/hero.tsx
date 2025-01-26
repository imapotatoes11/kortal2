'use client'

export default function Hero() {
    // const [mounted, setMounted] = useState(false);

    // useEffect(() => {
    //     setMounted(true);
    // }, []);

    // if (!mounted) {
    //     return null;
    // }

    return (
        <div className="h-96 w-full flex items-center justify-center">
            <div className="w-[350px]">
                <div className="pt-6 flex flex-col items-center gap-4">
                    <p className="text-lg">Hello World</p>
                </div>
            </div>
        </div>
    );
}