USE knkn;
SET NAMES utf8mb4;

INSERT IGNORE INTO artifacts (
  id, name, description, description_en, cultural_info, cultural_info_en, image_url, location, total_supply, remaining_stock
) VALUES
(
  'artifact-trong-dong-001',
  'Trống Đồng Đông Sơn',
  'Trống đồng Đông Sơn là biểu tượng văn hóa nổi bật của nền văn minh Việt cổ, được chế tác tinh xảo từ hợp kim đồng.',
  'The Dong Son Bronze Drum is an iconic cultural symbol of ancient Vietnamese civilization, expertly crafted from bronze alloy.',
  'Trống đồng Đông Sơn xuất hiện vào khoảng thế kỷ 7 TCN đến thế kỷ 2 SCN, thuộc nền văn hóa Đông Sơn ở miền Bắc Việt Nam. Những chiếc trống này không chỉ là nhạc cụ mà còn là biểu tượng quyền lực, tín ngưỡng và bản sắc dân tộc. Hoa văn trên mặt trống thể hiện cảnh sinh hoạt, lễ hội và các hình ảnh thiên nhiên đặc trưng của người Việt cổ. Đây là di sản văn hóa vô giá của dân tộc Việt Nam, được công nhận là bảo vật quốc gia.',
  'Dong Son Bronze Drums date from approximately the 7th century BC to the 2nd century AD, belonging to the Dong Son culture of northern Vietnam. These drums were not merely musical instruments but also symbols of power, belief, and national identity. The intricate motifs on the drum face depict daily life scenes, festivals, and natural imagery characteristic of ancient Vietnamese people. They are an invaluable cultural heritage, recognized as national treasures of Vietnam.',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/Dong_Son_drum.jpg/800px-Dong_Son_drum.jpg',
  'Bảo tàng Lịch sử Quốc gia, Hà Nội',
  20,
  20
),
(
  'artifact-ao-dai-002',
  'Áo Dài Truyền Thống',
  'Áo dài là trang phục truyền thống của người Việt Nam, biểu tượng của vẻ đẹp duyên dáng và thanh lịch.',
  'The Áo Dài is Vietnam\'s traditional garment, a symbol of graceful and elegant beauty.',
  'Áo dài có lịch sử phát triển hơn 300 năm, bắt nguồn từ thế kỷ 18 dưới thời chúa Nguyễn Phúc Khoát. Qua từng thời kỳ lịch sử, áo dài đã được cải tiến để phù hợp với xu thế thẩm mỹ nhưng vẫn giữ được nét truyền thống đặc trưng. Áo dài không chỉ là trang phục mà còn là biểu tượng văn hóa, được mặc trong các dịp lễ hội, cưới hỏi và các sự kiện trang trọng. UNESCO đã ghi nhận áo dài là di sản văn hóa phi vật thể của Việt Nam.',
  'The Áo Dài has a history of over 300 years, originating in the 18th century under Lord Nguyễn Phúc Khoát. Throughout different historical periods it has been refined to match evolving aesthetics while retaining its distinctive traditional character. The Áo Dài is not merely clothing but a cultural symbol, worn at festivals, weddings, and formal occasions. UNESCO has recognized the Áo Dài as an intangible cultural heritage of Vietnam.',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Vietnamese_woman_in_ao_dai.jpg/800px-Vietnamese_woman_in_ao_dai.jpg',
  'Bảo tàng Phụ nữ Việt Nam, Hà Nội',
  100,
  100
),
(
  'artifact-non-la-003',
  'Nón Lá Việt Nam',
  'Nón lá là chiếc mũ truyền thống của người Việt, được làm từ lá cọ và tre, gắn liền với hình ảnh người phụ nữ Việt Nam.',
  'The Nón Lá (conical leaf hat) is Vietnam\'s traditional hat, handcrafted from palm leaves and bamboo, closely associated with the image of Vietnamese women.',
  'Nón lá có lịch sử hơn 3000 năm tại Việt Nam, được làm thủ công từ lá cọ phơi khô và khung tre uốn cong. Mỗi chiếc nón đều là tác phẩm nghệ thuật thủ công tinh tế, phản ánh tài khéo léo và sự sáng tạo của người thợ thủ công Việt Nam. Nón lá không chỉ có tác dụng che mưa, che nắng mà còn là biểu tượng văn hóa của người Việt, thể hiện sự thanh tao và giản dị. Các làng nghề làm nón nổi tiếng như Huế (nón bài thơ), Hà Tây đã được công nhận là làng nghề truyền thống.',
  'The Nón Lá has a history of over 3,000 years in Vietnam, handmade from dried palm leaves stretched over a curved bamboo frame. Each hat is a delicate work of craftsmanship, reflecting the skill and creativity of Vietnamese artisans. Beyond its practical use as shelter from rain and sun, the Nón Lá is a cultural emblem of Vietnam, representing grace and simplicity. Famous hat-making villages such as Huế (known for the "poem hat") and Hà Tây have been recognized as traditional craft villages.',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/0/06/Vietnamese_conical_hat.jpg/800px-Vietnamese_conical_hat.jpg',
  'Làng nghề Chuông, Hà Tây',
  50,
  50
);

INSERT IGNORE INTO users (username, password) VALUES
('test', 'scrypt$ff9a0f5e2fe02c330c4f30d7ceaf4f59$c99c93bed46cd3a0c661d46d234246d3b6f404b430590d4c8fb38608d052a8ebecc98d4fa53186c3339c20a0ad19807c6b3e296444d502a398c363a674d31865'),
('test2', 'scrypt$2cef56a4daba73a64524e741d3b9d87d$be841de6c738b34950d2da6c014f389efbcf2cf3a62953960782e4d70bdba2c05da25a5872b645c672513d2770a3002610b42d787ebf2b7d1c8db1bc88957013');
