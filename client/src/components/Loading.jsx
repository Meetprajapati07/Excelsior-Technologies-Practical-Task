export default function Loading({ message = "Loading..." }) {
    return (
        <span aria-busy="true" className="loading">{message}</span>
    );
}