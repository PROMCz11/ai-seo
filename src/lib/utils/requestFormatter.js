export const successfullRequest = data => {
    return { status: true, data: data || null };
}

export const failedRequest = message => {
    return { status: false, message: message || "Something went wrong" };
}