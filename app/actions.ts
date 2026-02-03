'use server';

import { encodedRedirect } from '@/utils/utils';
import { createClient } from '@/utils/supabase/server';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

export const signUpAction = async (formData: FormData) => {
    const email = formData.get('email')?.toString();
    const password = formData.get('password')?.toString();
    const supabase = await createClient();
    const origin = (await headers()).get('origin');

    if (!email || !password) {
        return encodedRedirect(
            'error',
            '/sign-up',
            'Email and password are required'
        );
    }

    const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
            emailRedirectTo: `${origin}/auth/callback`,
        },
    });

    if (error) {
        console.error(error.code + ' ' + error.message);
        return encodedRedirect('error', '/sign-up', error.message);
    } else {
        return encodedRedirect(
            'success',
            '/sign-up',
            'Thanks for signing up! Please check your email for a verification link.'
        );
    }
};

export const signInAction = async (formData: FormData) => {
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const supabase = await createClient();

    const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
    });

    if (error) {
        return encodedRedirect('error', '/sign-in', error.message);
    }

    return redirect('/protected');
};

export const forgotPasswordAction = async (formData: FormData) => {
    const email = formData.get('email')?.toString();
    const supabase = await createClient();
    const origin = (await headers()).get('origin');
    const callbackUrl = formData.get('callbackUrl')?.toString();

    if (!email) {
        return encodedRedirect(
            'error',
            '/forgot-password',
            'Email is required'
        );
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${origin}/auth/callback?redirect_to=/protected/reset-password`,
    });

    if (error) {
        console.error(error.message);
        return encodedRedirect(
            'error',
            '/forgot-password',
            'Could not reset password'
        );
    }

    if (callbackUrl) {
        return redirect(callbackUrl);
    }

    return encodedRedirect(
        'success',
        '/forgot-password',
        'Check your email for a link to reset your password.'
    );
};

export const resetPasswordAction = async (formData: FormData) => {
    const supabase = await createClient();

    const password = formData.get('password') as string;
    const confirmPassword = formData.get('confirmPassword') as string;

    if (!password || !confirmPassword) {
        encodedRedirect(
            'error',
            '/protected/reset-password',
            'Password and confirm password are required'
        );
    }

    if (password !== confirmPassword) {
        encodedRedirect(
            'error',
            '/protected/reset-password',
            'Passwords do not match'
        );
    }

    const { error } = await supabase.auth.updateUser({
        password: password,
    });

    if (error) {
        encodedRedirect(
            'error',
            '/protected/reset-password',
            'Password update failed'
        );
    }

    encodedRedirect('success', '/protected/reset-password', 'Password updated');
};

export const signOutAction = async () => {
    const supabase = await createClient();
    await supabase.auth.signOut();
    // return redirect("/sign-in");
    return redirect('/');
};

export const createEventAction = async (formData: FormData) => {
    const supabase = await createClient();

    // Get form data
    const name = formData.get('eventName') as string;
    const type = formData.get('eventType') as string;
    const date = formData.get('eventDate') as string;
    const time = formData.get('eventTime') as string;
    const allDay = formData.get('eventAllDay') === 'on';
    const location = formData.get('eventLocation') as string;
    const description = formData.get('eventDescription') as string;

    // // Generate date-mmddyy format from the date input
    // const dateObj = new Date(date);
    // const month = String(dateObj.getMonth() + 1).padStart(2, "0");
    // const day = String(dateObj.getDate()).padStart(2, "0");
    // const year = String(dateObj.getFullYear()).slice(-2);
    // const dateMmddyy = `${month}-${day}-${year}`;
    // Generate date-mmddyy format from the date input (YYYY-MM-DD)
    // Parse directly from string to avoid timezone issues
    const [year, month, day] = date.split('-');
    const dateMmddyy = `${month}-${day}-${year.slice(-2)}`;

    // Combine date and time for datetime field
    const datetime = allDay ? date : `${date}T${time}`;

    const { data, error } = await supabase.from('events').insert([
        {
            name: name,
            type: type,
            description: description,
            datetime: datetime,
            location: location,
            all_day: allDay,
            'date-mmddyy': dateMmddyy,
        },
    ]);

    if (error) {
        console.error(error);
        return encodedRedirect('error', '/protected', 'Event creation failed');
    }

    return encodedRedirect('success', '/protected', 'Event created');
};

export const updateEventAction = async (formData: FormData) => {
    const supabase = await createClient();

    const id = formData.get('eventId') as string;
    const name = formData.get('eventName') as string;
    const type = formData.get('eventType') as string;
    const date = formData.get('eventDate') as string;
    const time = formData.get('eventTime') as string | null;
    const allDay = formData.get('eventAllDay') === 'on';
    const location = formData.get('eventLocation') as string;
    const description = formData.get('eventDescription') as string;

    if (!id || !name || !type || !date || (!allDay && !time)) {
        return encodedRedirect('error', '/protected', 'Event update failed');
    }

    // const dateObj = new Date(date);
    // const month = String(dateObj.getMonth() + 1).padStart(2, "0");
    // const day = String(dateObj.getDate()).padStart(2, "0");
    // const year = String(dateObj.getFullYear()).slice(-2);
    // const dateMmddyy = `${month}-${day}-${year}`;
    // Parse directly from string to avoid timezone issues
    const [year, month, day] = date.split('-');
    const dateMmddyy = `${month}-${day}-${year.slice(-2)}`;

    const datetime = allDay ? date : `${date}T${time}`;

    const { error } = await supabase
        .from('events')
        .update({
            name: name,
            type: type,
            description: description,
            datetime: datetime,
            location: location,
            all_day: allDay,
            'date-mmddyy': dateMmddyy,
        })
        .eq('id', id);

    if (error) {
        console.error(error);
        return encodedRedirect('error', '/protected', 'Event update failed');
    }

    return encodedRedirect('updated', '/protected', 'Event updated');
};

export const deleteEventAction = async (formData: FormData) => {
    const supabase = await createClient();
    const id = formData.get('eventId') as string;

    if (!id) {
        return encodedRedirect('error', '/protected', 'Event deletion failed');
    }

    const { error } = await supabase.from('events').delete().eq('id', id);

    if (error) {
        console.error(error);
        return encodedRedirect('error', '/protected', 'Event deletion failed');
    }

    return encodedRedirect('deleted', '/protected', 'Event deleted');
};
