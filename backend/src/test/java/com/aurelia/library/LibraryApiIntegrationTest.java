package com.aurelia.library;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class LibraryApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void fullAuthAndBorrowLifecycleWorks() throws Exception {
        // 1. Health check
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        // 2. Seeded books are returned
        MvcResult booksRes = mockMvc.perform(get("/api/books"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.books.length()").value(12))
                .andReturn();

        JsonNode booksJson = objectMapper.readTree(booksRes.getResponse().getContentAsString());
        long availableBookId = -1;
        for (JsonNode b : booksJson.path("data").path("books")) {
            if (b.path("availableCopies").asInt() > 0) {
                availableBookId = b.path("id").asLong();
                break;
            }
        }
        assertThat(availableBookId).isPositive();

        // 3. Register user
        String registerPayload = """
            {
              "name": "Alice Reader",
              "email": "alice@example.com",
              "password": "password123",
              "confirmPassword": "password123",
              "phone": "09123456789"
            }
            """;

        MvcResult regRes = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.token").isNotEmpty())
                .andReturn();

        JsonNode regJson = objectMapper.readTree(regRes.getResponse().getContentAsString());
        String token = regJson.path("data").path("token").asText();
        String memberId = regJson.path("data").path("user").path("memberId").asText();
        assertThat(memberId).startsWith("LIB-");

        // 4. Reserve book online -> RESERVED with pickupCode
        MvcResult borrowRes = mockMvc.perform(post("/api/borrow/" + availableBookId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.status").value("RESERVED"))
                .andExpect(jsonPath("$.data.pickupCode").isNotEmpty())
                .andReturn();

        JsonNode borrowData = objectMapper.readTree(borrowRes.getResponse().getContentAsString()).path("data");
        long borrowId = borrowData.path("id").asLong();
        String pickupCode = borrowData.path("pickupCode").asText();
        assertThat(pickupCode).startsWith("AUR-");

        // 5. Duplicate reservation blocked (409)
        mockMvc.perform(post("/api/borrow/" + availableBookId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isConflict());

        // 5b. Admin logs in, looks up QR pickupCode, and confirms handover -> BORROWED
        MvcResult adminLoginEarly = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"admin@aurelia.lib\",\"password\":\"admin1234\"}"))
                .andExpect(status().isOk())
                .andReturn();
        String earlyAdminToken = objectMapper.readTree(adminLoginEarly.getResponse().getContentAsString())
                .path("data").path("token").asText();

        mockMvc.perform(get("/api/admin/pickup/" + pickupCode)
                        .header("Authorization", "Bearer " + earlyAdminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.pickupCode").value(pickupCode));

        mockMvc.perform(post("/api/admin/borrows/" + borrowId + "/confirm-pickup")
                        .header("Authorization", "Bearer " + earlyAdminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("BORROWED"));

        // 6. Extend with wrong memberId -> 403
        mockMvc.perform(post("/api/borrow-records/" + borrowId + "/extend")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"memberId\":\"LIB-0000-00000\"}"))
                .andExpect(status().isForbidden());

        // 7. Extend with correct memberId -> 200
        mockMvc.perform(post("/api/borrow-records/" + borrowId + "/extend")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"memberId\":\"" + memberId + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.extendedCount").value(1));

        // 8. Return book -> 200
        mockMvc.perform(post("/api/borrow-records/" + borrowId + "/return")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("RETURNED"))
                .andExpect(jsonPath("$.data.fineAmount").value(0));

        // 9. Post a review & check similar books
        mockMvc.perform(post("/api/books/" + availableBookId + "/reviews")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"rating\":5,\"comment\":\"Wonderful read!\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.rating").value(5));

        mockMvc.perform(get("/api/books/" + availableBookId + "/similar"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(4));

        // 10. Regular user blocked from admin API (403)
        mockMvc.perform(get("/api/admin/stats")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());

        // 11. Default admin logs in and performs Book CRUD
        MvcResult adminLogin = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"admin@aurelia.lib\",\"password\":\"admin1234\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.user.role").value("ADMIN"))
                .andReturn();

        String adminToken = objectMapper.readTree(adminLogin.getResponse().getContentAsString())
                .path("data").path("token").asText();

        mockMvc.perform(get("/api/admin/stats")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalBooks").value(12));

        MvcResult createdBook = mockMvc.perform(post("/api/admin/books")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            {
                              "title": "Test Admin Volume",
                              "author": "Admin Author",
                              "genre": "Technology",
                              "description": "Created by integration test",
                              "coverImage": "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80",
                              "totalCopies": 3,
                              "availableCopies": 3
                            }
                            """))
                .andExpect(status().isCreated())
                .andReturn();

        long createdId = objectMapper.readTree(createdBook.getResponse().getContentAsString())
                .path("data").path("id").asLong();

        mockMvc.perform(delete("/api/admin/books/" + createdId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());
    }
}
