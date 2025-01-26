interface CodeProps {
    children: string;
}

export default function Code({ children }: CodeProps) {
    return (
        <div className="overflow-auto w-fit bg-zinc-100 dark:bg-zinc-950 text-gray-100 rounded-md p-0.5 text-black dark:text-white">
            <pre>
                <code>{children}</code>
            </pre>
        </div>
    );
}