function FeedBackUser() {
    return (
        <div className="w-full bg-gray-50 py-12">
            <div className=" mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                {/* Left - Hình khách hàng */}
                <div className="">
                    <img src="https://5sfashion.vn/frontend/assets/images/customer_fb.png" alt="" />
                </div>

                {/* Right - Nội dung */}
                <div>
                    <h2 className="text-xl font-bold text-red-700 mb-4 uppercase">
                        Cảm nhận của khách hàng về 5S Fashion
                    </h2>
                    <p className="text-gray-700 mb-4 leading-relaxed">
                        Trong 5 năm nghiên cứu và phát triển, với sứ mệnh đem lại cho khách hàng những dịch vụ 5 sao,
                        sản phẩm 5 sao, 5S Fashion đã để lại trong lòng khách hàng nhiều ấn tượng và tình cảm.
                    </p>
                    <p className="text-gray-700 mb-6 leading-relaxed">
                        Với mong muốn đồng hành cùng phái mạnh trên mọi con đường, 5S Fashion là người bạn tốt nhất giúp
                        phái mạnh tự tin, bản lĩnh trong công việc cũng như trách nhiệm, mẫu mực trong gia đình.
                    </p>
                    <button className="bg-red-700 text-white px-6 py-2 rounded-md shadow hover:bg-red-800 transition">
                        Tìm hiểu thêm
                    </button>
                </div>
            </div>
        </div>
    );
}

export default FeedBackUser;
// ảnh feed
