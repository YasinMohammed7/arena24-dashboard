import loginImg from "@/assets/android_icon.jpg";

export default function AuthIlustration() {
  return (
    <div
      className="p-6 flex-1 hidden md:block bg-cover bg-[center_bottom_30%] bg-no-repeat"
      style={{ backgroundImage: `url(${loginImg})` }}
    ></div>
  );
}
