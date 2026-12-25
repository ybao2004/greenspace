// Tìm hai phần tử HTML theo id.
const viTri = document.querySelector("#vi-tri");
const goiY = document.querySelector("#goi-y");

// Khi người dùng đổi vị trí, cập nhật dòng gợi ý.
viTri.addEventListener("change", function () {
  if (viTri.value === "ban") {
    goiY.textContent = "Gợi ý: Trầu bà — 65.000 đ / chậu.";
  } else if (viTri.value === "cua-so") {
    goiY.textContent = "Gợi ý: Lưỡi hổ mini — 75.000 đ / chậu.";
  } else if (viTri.value === "ban-cong") {
    goiY.textContent = "Gợi ý: Sen đá — 45.000 đ / chậu.";
  } else {
    goiY.textContent = "";
  }
});
