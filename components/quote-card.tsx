'use client';
import { RefreshCcw } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { useState, useEffect } from 'react';

function getRandomElement(arr: String[]): String {
    return arr[Math.floor(Math.random() * arr.length)];
}

interface QuoteCardProps {
    quotes: any[];
}
export default function QuoteCard({ quotes = [] }: QuoteCardProps) {
    const [quote, setQuote] = useState<String>(
        JSON.parse(JSON.stringify(getRandomElement(quotes || [])))['quote']
    );

    useEffect(() => {
        setQuote(
            JSON.parse(JSON.stringify(getRandomElement(quotes || [])))['quote']
        );
    }, []);

    return (
        <div className="max-w-xl">
            <Card>
                <CardHeader>
                    <CardTitle className="flex flex-row justify-between items-center">
                        <span>Q:</span>
                        <Button
                            variant="ghost"
                            onClick={() =>
                                setQuote(
                                    JSON.parse(
                                        JSON.stringify(
                                            getRandomElement(quotes || [])
                                        )
                                    )['quote']
                                )
                            }
                        >
                            <RefreshCcw width={20} height={20} />
                        </Button>
                    </CardTitle>
                </CardHeader>
                <CardContent>{quote}</CardContent>
            </Card>
        </div>
    );
}
